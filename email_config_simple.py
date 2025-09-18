import sqlite3
import os

class EmailConfig:
    def __init__(self):
        self.db_path = os.path.join(os.path.dirname(__file__), '..', 'database', 'app.db')
        self.init_db()
    
    def init_db(self):
        """Inicializa o banco de dados"""
        os.makedirs(os.path.dirname(self.db_path), exist_ok=True)
        
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS email_config (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                smtp_server TEXT NOT NULL,
                smtp_port INTEGER NOT NULL,
                email TEXT NOT NULL,
                password TEXT NOT NULL,
                use_ssl BOOLEAN NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        conn.commit()
        conn.close()
    
    def save_config(self, smtp_server, smtp_port, email, password, use_ssl):
        """Salva a configuração de email (versão simplificada sem criptografia)"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Remove configuração anterior
        cursor.execute('DELETE FROM email_config')
        
        # Insere nova configuração
        cursor.execute('''
            INSERT INTO email_config (smtp_server, smtp_port, email, password, use_ssl)
            VALUES (?, ?, ?, ?, ?)
        ''', (smtp_server, smtp_port, email, password, use_ssl))
        
        conn.commit()
        conn.close()
        
        return True
    
    def get_config(self):
        """Recupera a configuração de email"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('SELECT smtp_server, smtp_port, email, password, use_ssl FROM email_config ORDER BY id DESC LIMIT 1')
        result = cursor.fetchone()
        
        conn.close()
        
        if result:
            return {
                'smtp_server': result[0],
                'smtp_port': result[1],
                'email': result[2],
                'password': result[3],
                'use_ssl': bool(result[4])
            }
        
        return None
    
    def test_connection(self, smtp_server, smtp_port, email, password, use_ssl):
        """Testa a conexão SMTP"""
        import smtplib
        from email.mime.text import MIMEText
        
        try:
            if use_ssl:
                server = smtplib.SMTP_SSL(smtp_server, smtp_port)
            else:
                server = smtplib.SMTP(smtp_server, smtp_port)
                server.starttls()
            
            server.login(email, password)
            server.quit()
            return True, "Conexão testada com sucesso!"
        
        except Exception as e:
            return False, f"Erro na conexão: {str(e)}"

