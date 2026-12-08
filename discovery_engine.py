"""
discovery_engine.py
Escaneo de solo lectura para localizar identificadores ecuatorianos (cedula/RUC)
en bases de datos relacionales. Cumple Art. 11 LOPDP (minimizacion):
NO exporta valores reales, solo metadatos de hallazgo.

Uso:
    export AUDIT_DB_NAME=rat_lopdp
    export AUDIT_DB_USER=auditor_ro
    export AUDIT_DB_PASSWORD=tu_clave
    export AUDIT_DB_HOST=localhost
    python3 discovery_engine.py

Dependencias:
    pip install psycopg2-binary --break-system-packages
"""

import os
import hashlib
import json
import logging
from datetime import datetime, timezone

import psycopg2
from psycopg2 import sql

logging.basicConfig(
    filename="discovery_audit.log",
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s",
)

# --- Credenciales SOLO desde entorno / gestor de secretos ---
DB_CONFIG = {
    "dbname": os.environ["AUDIT_DB_NAME"],
    "user": os.environ["AUDIT_DB_USER"],          # usuario de solo lectura (auditor_ro)
    "password": os.environ["AUDIT_DB_PASSWORD"],  # inyectado por Vault/CI, nunca en codigo
    "host": os.environ.get("AUDIT_DB_HOST", "localhost"),
    "connect_timeout": 5,
    "options": "-c statement_timeout=3000",       # evita bloqueos en produccion
}


def validar_cedula_ec(cedula: str) -> bool:
    if not cedula or len(cedula) != 10 or not cedula.isdigit():
        return False
    provincia = int(cedula[:2])
    if not (1 <= provincia <= 24 or provincia == 30):
        return False
    if int(cedula[2]) >= 6:
        return False
    coeficientes = [2, 1, 2, 1, 2, 1, 2, 1, 2]
    suma = sum(
        (int(d) * c if int(d) * c < 10 else int(d) * c - 9)
        for d, c in zip(cedula[:9], coeficientes)
    )
    return (10 - (suma % 10)) % 10 == int(cedula[9])


def validar_ruc_ec(ruc: str) -> bool:
    return len(ruc) == 13 and ruc.isdigit() and validar_cedula_ec(ruc[:10])


def sellar_evento(evento: dict) -> dict:
    """Sella un hallazgo con timestamp UTC + hash SHA-256 para trazabilidad forense."""
    payload = json.dumps(evento, sort_keys=True).encode()
    evento["timestamp_utc"] = datetime.now(timezone.utc).isoformat()
    evento["hash_sha256"] = hashlib.sha256(payload).hexdigest()
    return evento


def escanear_esquema(conn) -> list[dict]:
    hallazgos = []
    with conn.cursor() as cur:
        cur.execute(
            """
            SELECT table_name, column_name FROM information_schema.columns
            WHERE data_type IN ('character varying', 'text')
              AND table_schema = 'public';
            """
        )
        campos = cur.fetchall()

    for tabla, columna in campos:
        try:
            with conn.cursor() as cur:
                # Identifier() previene inyeccion SQL via nombres de tabla/columna
                query = sql.SQL("SELECT {col} FROM {tbl} WHERE {col} IS NOT NULL LIMIT 200").format(
                    col=sql.Identifier(columna), tbl=sql.Identifier(tabla)
                )
                cur.execute(query)
                muestras = cur.fetchall()

            for (valor,) in muestras:
                valor_str = str(valor).strip() if valor is not None else ""
                if validar_cedula_ec(valor_str) or validar_ruc_ec(valor_str):
                    hallazgos.append(
                        sellar_evento(
                            {
                                "tabla": tabla,
                                "columna": columna,
                                "tipo_identificador": "Cedula/RUC EC",
                                # NUNCA se guarda el valor real: solo el hallazgo
                            }
                        )
                    )
                    break
        except Exception as exc:
            logging.warning("Fallo escaneando %s.%s: %s", tabla, columna, exc)
            continue

    return hallazgos


def main():
    conn = psycopg2.connect(**DB_CONFIG)
    conn.set_session(readonly=True, autocommit=True)  # refuerzo de solo lectura a nivel driver
    try:
        hallazgos = escanear_esquema(conn)
        logging.info("Escaneo completo: %d hallazgos", len(hallazgos))
        with open("reporte_hallazgos.json", "w", encoding="utf-8") as f:
            json.dump(hallazgos, f, indent=2, ensure_ascii=False)
        print(f"Escaneo completado: {len(hallazgos)} hallazgo(s). Ver reporte_hallazgos.json")
    finally:
        conn.close()


if __name__ == "__main__":
    main()
