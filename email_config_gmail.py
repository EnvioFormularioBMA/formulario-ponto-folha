import sqlite3
import os
import smtplib
import ssl
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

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
        """Salva a configuração de email"""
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
        """Testa a conexão SMTP com configurações específicas para Gmail"""
        try:
            # Configurações específicas para Gmail
            if 'gmail.com' in smtp_server.lower():
                # Para Gmail, sempre usar TLS na porta 587
                if smtp_port == 587:
                    # Criar contexto SSL seguro
                    context = ssl.create_default_context()
                    
                    # Conectar usando SMTP normal e depois STARTTLS
                    server = smtplib.SMTP(smtp_server, smtp_port)
                    server.ehlo()  # Identificar-se com o servidor
                    server.starttls(context=context)  # Habilitar segurança
                    server.ehlo()  # Re-identificar como conexão criptografada
                    
                elif smtp_port == 465:
                    # Para porta 465, usar SMTP_SSL diretamente
                    context = ssl.create_default_context()
                    server = smtplib.SMTP_SSL(smtp_server, smtp_port, context=context)
                    server.ehlo()
                
                else:
                    return False, "Para Gmail, use porta 587 (TLS) ou 465 (SSL)"
            
            else:
                # Para outros provedores
                if use_ssl and smtp_port == 465:
                    context = ssl.create_default_context()
                    server = smtplib.SMTP_SSL(smtp_server, smtp_port, context=context)
                else:
                    server = smtplib.SMTP(smtp_server, smtp_port)
                    if use_ssl:
                        context = ssl.create_default_context()
                        server.starttls(context=context)
            
            # Tentar fazer login
            server.login(email, password)
            server.quit()
            
            return True, "Conexão testada com sucesso!"
        
        except smtplib.SMTPAuthenticationError as e:
            if "app password" in str(e).lower() or "application-specific" in str(e).lower():
                return False, "Erro de autenticação: Use uma senha de aplicativo do Gmail, não a senha normal da conta."
            else:
                return False, f"Erro de autenticação: {str(e)}"
        
        except smtplib.SMTPException as e:
            return False, f"Erro SMTP: {str(e)}"
        
        except Exception as e:
            return False, f"Erro na conexão: {str(e)}"
    
    def send_email(self, recipient_email, subject, html_content, sender_name="Sistema Ponto-Folha"):
        """Envia email usando as configurações salvas"""
        config = self.get_config()
        if not config:
            return False, "Configuração de email não encontrada"
        
        try:
            # Criar mensagem
            msg = MIMEMultipart('alternative')
            msg['Subject'] = subject
            msg['From'] = f"{sender_name} <{config['email']}>"
            msg['To'] = recipient_email
            
            # Adicionar conteúdo HTML
            html_part = MIMEText(html_content, 'html', 'utf-8')
            msg.attach(html_part)
            
            # Configurar servidor SMTP
            if 'gmail.com' in config['smtp_server'].lower():
                # Configuração específica para Gmail
                if config['smtp_port'] == 587:
                    context = ssl.create_default_context()
                    server = smtplib.SMTP(config['smtp_server'], config['smtp_port'])
                    server.ehlo()
                    server.starttls(context=context)
                    server.ehlo()
                elif config['smtp_port'] == 465:
                    context = ssl.create_default_context()
                    server = smtplib.SMTP_SSL(config['smtp_server'], config['smtp_port'], context=context)
                    server.ehlo()
                else:
                    return False, "Porta inválida para Gmail. Use 587 ou 465."
            else:
                # Outros provedores
                if config['use_ssl'] and config['smtp_port'] == 465:
                    context = ssl.create_default_context()
                    server = smtplib.SMTP_SSL(config['smtp_server'], config['smtp_port'], context=context)
                else:
                    server = smtplib.SMTP(config['smtp_server'], config['smtp_port'])
                    if config['use_ssl']:
                        context = ssl.create_default_context()
                        server.starttls(context=context)
            
            # Fazer login e enviar
            server.login(config['email'], config['password'])
            server.send_message(msg)
            server.quit()
            
            return True, f"Email enviado com sucesso para {recipient_email}"
        
        except Exception as e:
            return False, f"Erro ao enviar email: {str(e)}"

