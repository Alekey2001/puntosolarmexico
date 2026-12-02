"""Prueba aislada: python3 test/crm-api.integration.py (requiere PHP y MariaDB locales)."""
import concurrent.futures
import http.cookiejar
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory(prefix='psm-crm-test-') as directory:
    temp = Path(directory)
    db_process = php_process = None
    try:
        dbdir = temp / 'db'
        subprocess.run(['mariadb-install-db', f'--datadir={dbdir}', '--auth-root-authentication-method=normal', '--skip-test-db'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        db_socket = temp / 'mysql.sock'
        log = (temp / 'process.log').open('w+')
        db_process = subprocess.Popen(['mariadbd', f'--datadir={dbdir}', f'--socket={db_socket}', f'--pid-file={temp / "mysql.pid"}', '--skip-networking', '--innodb-buffer-pool-size=32M'], stdout=log, stderr=log)
        def sql(statement):
            return subprocess.run(['mariadb', '--no-defaults', f'--socket={db_socket}', '-uroot', '-N', '-B'], input=statement, text=True, capture_output=True, check=True).stdout
        for _ in range(100):
            if db_socket.exists():
                try:
                    sql('SELECT 1;')
                    break
                except subprocess.CalledProcessError:
                    pass
            if db_process.poll() is not None:
                log.seek(0)
                raise RuntimeError(log.read())
            time.sleep(.1)
        else:
            raise RuntimeError('MariaDB no inició.')
        sql("CREATE DATABASE crm_test; CREATE USER 'crm_test'@'localhost' IDENTIFIED BY 'synthetic-test-only'; GRANT ALL ON crm_test.* TO 'crm_test'@'localhost';")
        schema = (ROOT / 'test/fixtures/crm-schema.sql').read_text()
        password_hash = subprocess.check_output(['php', '-r', "echo password_hash('Synthetic-Password-123', PASSWORD_DEFAULT);"], text=True)
        sql('USE crm_test; ' + schema + f"INSERT INTO usuarios (nombre, correo, password_hash, rol, estado) VALUES ('Administrador','admin@example.test','{password_hash}','admin','activo'), ('Editor','ti@example.test','{password_hash}','ti_editor','activo');")
        api = temp / 'public/api'
        api.mkdir(parents=True)
        for path in (ROOT / 'public/api').glob('*.php'):
            if path.name != 'config.php':
                shutil.copy(path, api / path.name)
        (api / 'config.php').write_text("<?php define('DB_HOST','localhost'); define('DB_NAME','crm_test'); define('DB_USER','crm_test'); define('DB_PASS','synthetic-test-only'); define('CONTACT_EMAIL','test@example.test');")
        sessions = temp / 'sessions'; sessions.mkdir()
        with socket.socket() as reservation:
            reservation.bind(('127.0.0.1', 0)); port = reservation.getsockname()[1]
        env = dict(os.environ, PHP_CLI_SERVER_WORKERS='4')
        # El transporte de prueba falla deliberadamente: ningún correo sale del equipo.
        php_process = subprocess.Popen(['php', '-d', f'pdo_mysql.default_socket={db_socket}', '-d', f'session.save_path={sessions}', '-d', 'sendmail_path=/bin/false', '-S', f'127.0.0.1:{port}', '-t', str(temp / 'public')], env=env, stdout=log, stderr=log, start_new_session=True)
        base = f'http://127.0.0.1:{port}/api/'
        def client():
            return urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
        def request(opener, endpoint, method='GET', data=None, status=200, origin=None, form=False):
            headers = {}
            if data is not None:
                headers['Content-Type'] = 'application/x-www-form-urlencoded' if form else 'application/json'
                body = urllib.parse.urlencode(data).encode() if form else json.dumps(data).encode()
            else:
                body = None
            if origin: headers['Origin'] = origin
            req = urllib.request.Request(base + endpoint + ('' if '.php' in endpoint else '.php'), data=body, headers=headers, method=method)
            try: response = opener.open(req)
            except urllib.error.HTTPError as error: response = error
            raw = response.read().decode()
            assert response.status == status, (endpoint, response.status, raw)
            return json.loads(raw)
        anon = client()
        for _ in range(50):
            try:
                request(anon, 'crm-resumen', status=401); break
            except urllib.error.URLError: time.sleep(.1)
        admin = client(); editor = client()
        for opener, email in [(admin, 'admin@example.test'), (editor, 'ti@example.test')]:
            request(opener, 'login', 'POST', {'correo': email, 'password': 'Synthetic-Password-123'})
        assert request(admin, 'crm-resumen')['contadores']['total'] == 0
        for endpoint in ['crm-prospectos', 'crm-cotizaciones']:
            for method in ['GET', 'POST', 'PATCH']:
                request(anon, endpoint, method, {} if method != 'GET' else None, status=401)
        request(admin, 'crm-prospectos', 'PATCH', {'id': 1, 'etapa': 'ganado'}, status=403, origin='https://evil.example')
        prospect = {'nombre': 'Prueba solar', 'correo': 'lead@example.test', 'telefono': '3331234567', 'tipo_proyecto': 'residencial', 'consumo_kwh': '600', 'notas': 'Primera nota'}
        first = request(admin, 'crm-prospectos', 'POST', prospect, status=201)['prospecto']
        assert first['folio'].endswith('-0001')
        request(editor, 'crm-prospectos', 'PATCH', {'id': first['id'], 'etapa': 'descartado'}, status=422)
        request(editor, 'crm-prospectos', 'PATCH', {'id': first['id'], 'etapa': 'descartado', 'motivo_descarte': 'Presupuesto', 'nota': 'Seguimiento registrado'})
        detail = request(admin, f"crm-prospectos.php?id={first['id']}")
        assert detail['prospecto']['motivo_descarte'] == 'Presupuesto'
        assert any(x['tipo'] == 'cambio_etapa' for x in detail['actividad'])
        assert 'Primera nota' in detail['prospecto']['notas'] and 'Seguimiento registrado' in detail['prospecto']['notas']
        request(admin, 'crm-prospectos', 'PATCH', {'id': first['id'], 'etapa': 'cotizado'})
        assert request(admin, f"crm-prospectos.php?id={first['id']}")['prospecto']['motivo_descarte'] is None
        quote = {'prospecto_id': first['id'], 'sistema_kwp': '6.6', 'num_paneles': 12, 'monto_total_mxn': '125000.50', 'detalles_json': {'descripcion': 'Sistema de prueba'}}
        q = request(editor, 'crm-cotizaciones', 'POST', quote, status=201)['cotizacion']
        request(admin, 'crm-cotizaciones', 'PATCH', {'id': q['id'], 'estado': 'aceptada'})
        request(admin, 'crm-cotizaciones', 'POST', {**quote, 'prospecto_id': 9999}, status=404)
        request(admin, 'crm-cotizaciones', 'POST', {**quote, 'num_paneles': '1.5'}, status=422)
        summary = request(editor, 'crm-resumen')
        assert summary['contadores']['cotizadas'] == 1
        assert summary['contadores']['total_cotizaciones'] == 1
        assert float(summary['contadores']['total_cotizado']) == 125000.5
        assert request(admin, 'crm-prospectos.php?q=%25')['total'] == 0
        assert request(admin, 'crm-prospectos.php?etapa=ganado')['total'] == 0
        assert request(admin, 'crm-prospectos.php?tipo_proyecto=residencial')['total'] == 1
        public = {'nombre': 'Entrada web', 'correo': 'web@example.test', 'telefono': '3331234567', 'origen': 'web_calculadora', 'tipo_proyecto': 'comercial', 'consumo_kwh': '1200', 'pago': '10000'}
        response = request(anon, 'enviar-correo', 'POST', public, form=True)
        assert response['success'] is True  # Captura conservada incluso sin correo.
        assert sql("USE crm_test; SELECT COUNT(*) FROM crm_actividad WHERE tipo='entrada_web';").strip() == '1'
        assert sql("USE crm_test; SELECT recibo_cfe_mxn IS NULL FROM prospectos WHERE origen='web_calculadora';").strip() == '1'
        request(anon, 'enviar-correo', 'POST', {**public, 'tipo_proyecto': 'invalido'}, form=True, status=422)
        # Solicitudes concurrentes con sesiones distintas comprueban la secuencia de folios.
        def create(index):
            return request(client(), 'enviar-correo', 'POST', {**public, 'nombre': f'Concurrente {index}'}, form=True)
        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
            list(pool.map(create, range(8)))
        assert sql('USE crm_test; SELECT COUNT(*), COUNT(DISTINCT folio) FROM prospectos;').strip() == '10\t10'
        assert sql("USE crm_test; SELECT MAX(CAST(SUBSTRING_INDEX(folio,'-',-1) AS UNSIGNED)) FROM prospectos;").strip() == '10'
        # Forzar un fallo de actividad confirma que el alta se revierte completamente.
        sql("USE crm_test; CREATE TRIGGER test_activity_failure BEFORE INSERT ON crm_actividad FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Synthetic rollback test';")
        request(admin, 'crm-prospectos', 'POST', prospect, status=500)
        assert sql('USE crm_test; SELECT COUNT(*) FROM prospectos;').strip() == '10'
        sql('USE crm_test; DROP TRIGGER test_activity_failure;')
        request(anon, 'enviar-correo', 'POST', {**public, 'utm_source': 'qr', 'utm_medium': 'impreso'}, form=True)
        assert sql("USE crm_test; SELECT COUNT(*) FROM prospectos WHERE origen='qr_impreso' AND notas LIKE '%web_calculadora%';").strip() == '1'
        print('OK: autenticación, permisos, validación, folios concurrentes, filtros, notas, etapas, cotizaciones, captura web, resumen y rollback.')
    finally:
        if php_process:
            import signal
            os.killpg(php_process.pid, signal.SIGTERM)
            php_process.wait(timeout=10)
        if db_process:
            db_process.terminate(); db_process.wait(timeout=10)
