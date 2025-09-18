from flask import Blueprint, request, jsonify
from flask_mail import Mail, Message
from src.models.email_config_simple import EmailConfig
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import ssl
import hashlib

email_bp = Blueprint('email', __name__)

# Senha de acesso para configuração (hash SHA-256 de "BMA@2002")
ACCESS_PASSWORD_HASH = "8b5b9db0c13db24256c829aa364aa90c6d2ebb318993c6f2e57d3b6b9e3d7e4a"

def verify_access_password(password):
    """Verifica se a senha de acesso está correta"""
    password_hash = hashlib.sha256(password.encode()).hexdigest()
    return password_hash == ACCESS_PASSWORD_HASH

@email_bp.route('/verify-access', methods=['POST'])
def verify_access():
    """Verifica a senha de acesso para configuração de email"""
    try:
        data = request.get_json()
        password = data.get('password', '')
        
        if verify_access_password(password):
            return jsonify({'success': True, 'message': 'Acesso autorizado'})
        else:
            return jsonify({'success': False, 'message': 'Senha incorreta'}), 401
            
    except Exception as e:
        return jsonify({'success': False, 'message': f'Erro interno: {str(e)}'}), 500

@email_bp.route('/config', methods=['GET'])
def get_email_config():
    """Retorna a configuração atual de email (sem a senha)"""
    try:
        config = EmailConfig.get_current_config()
        if config:
            return jsonify({'success': True, 'config': config.to_dict()})
        else:
            return jsonify({'success': True, 'config': None})
    except Exception as e:
        return jsonify({'success': False, 'message': f'Erro ao buscar configuração: {str(e)}'}), 500

@email_bp.route('/config', methods=['POST'])
def save_email_config():
    """Salva a configuração de email"""
    try:
        data = request.get_json()
        
        # Verifica senha de acesso
        access_password = data.get('access_password', '')
        if not verify_access_password(access_password):
            return jsonify({'success': False, 'message': 'Senha de acesso incorreta'}), 401
        
        # Cria nova configuração
        config = EmailConfig(
            smtp_server=data.get('smtp_server'),
            smtp_port=int(data.get('smtp_port')),
            email=data.get('email'),
            use_ssl=data.get('use_ssl', True)
        )
        
        # Criptografa a senha
        config.encrypt_password(data.get('password'))
        
        # Salva no banco
        db.session.add(config)
        db.session.commit()
        
        return jsonify({'success': True, 'message': 'Configuração salva com sucesso'})
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': f'Erro ao salvar configuração: {str(e)}'}), 500

@email_bp.route('/test-config', methods=['POST'])
def test_email_config():
    """Testa a configuração de email"""
    try:
        data = request.get_json()
        
        # Verifica senha de acesso
        access_password = data.get('access_password', '')
        if not verify_access_password(access_password):
            return jsonify({'success': False, 'message': 'Senha de acesso incorreta'}), 401
        
        # Testa conexão SMTP
        smtp_server = data.get('smtp_server')
        smtp_port = int(data.get('smtp_port'))
        email = data.get('email')
        password = data.get('password')
        use_ssl = data.get('use_ssl', True)
        
        if use_ssl:
            context = ssl.create_default_context()
            server = smtplib.SMTP_SSL(smtp_server, smtp_port, context=context)
        else:
            server = smtplib.SMTP(smtp_server, smtp_port)
            server.starttls()
        
        server.login(email, password)
        server.quit()
        
        return jsonify({'success': True, 'message': 'Configuração testada com sucesso'})
        
    except Exception as e:
        return jsonify({'success': False, 'message': f'Erro ao testar configuração: {str(e)}'}), 500

@email_bp.route('/send-report', methods=['POST'])
def send_report():
    """Envia o relatório por email"""
    try:
        data = request.get_json()
        recipient_email = data.get('recipient_email')
        report_html = data.get('report_html')
        company_name = data.get('company_name', 'Empresa')
        
        if not recipient_email or not report_html:
            return jsonify({'success': False, 'message': 'Email do destinatário e conteúdo do relatório são obrigatórios'}), 400
        
        # Busca configuração atual
        config = EmailConfig.get_current_config()
        if not config:
            return jsonify({'success': False, 'message': 'Configuração de email não encontrada. Configure primeiro.'}), 400
        
        # Descriptografa a senha
        password = config.decrypt_password()
        
        # Prepara o email
        msg = MIMEMultipart('alternative')
        msg['Subject'] = f'Relatório de Configuração Ponto-Folha - {company_name}'
        msg['From'] = config.email
        msg['To'] = recipient_email
        
        # Conteúdo HTML do email
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Relatório de Configuração Ponto-Folha</title>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .header {{ background-color: #f8f9fa; padding: 20px; text-align: center; }}
                .content {{ padding: 20px; }}
                .footer {{ background-color: #f8f9fa; padding: 10px; text-align: center; font-size: 12px; color: #666; }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Relatório de Configuração Ponto-Folha</h1>
                <p>Empresa: {company_name}</p>
            </div>
            <div class="content">
                {report_html}
            </div>
            <div class="footer">
                <p>Este relatório foi gerado automaticamente pelo sistema de configuração Ponto-Folha.</p>
            </div>
        </body>
        </html>
        """
        
        html_part = MIMEText(html_content, 'html', 'utf-8')
        msg.attach(html_part)
        
        # Envia o email
        if config.use_ssl:
            context = ssl.create_default_context()
            server = smtplib.SMTP_SSL(config.smtp_server, config.smtp_port, context=context)
        else:
            server = smtplib.SMTP(config.smtp_server, config.smtp_port)
            server.starttls()
        
        server.login(config.email, password)
        server.send_message(msg)
        server.quit()
        
        return jsonify({'success': True, 'message': f'Relatório enviado com sucesso para {recipient_email}'})
        
    except Exception as e:
        return jsonify({'success': False, 'message': f'Erro ao enviar email: {str(e)}'}), 500

