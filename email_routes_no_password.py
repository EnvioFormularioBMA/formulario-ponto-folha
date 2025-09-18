from flask import Blueprint, request, jsonify
from flask_mail import Mail, Message
from src.models.email_config_simple import EmailConfig
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import ssl

email_bp = Blueprint('email', __name__)

@email_bp.route('/config', methods=['GET'])
def get_email_config():
    """Retorna a configuração atual de email (sem a senha)"""
    try:
        email_config = EmailConfig()
        config = email_config.get_config()
        if config:
            # Remove a senha da resposta por segurança
            config_response = config.copy()
            config_response.pop('password', None)
            return jsonify({'success': True, 'config': config_response})
        else:
            return jsonify({'success': True, 'config': None})
    except Exception as e:
        return jsonify({'success': False, 'message': f'Erro ao buscar configuração: {str(e)}'}), 500

@email_bp.route('/config', methods=['POST'])
def save_email_config():
    """Salva a configuração de email"""
    try:
        data = request.get_json()
        
        # Valida campos obrigatórios
        required_fields = ['smtp_server', 'smtp_port', 'email', 'password']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'success': False, 'message': f'Campo {field} é obrigatório'}), 400
        
        # Cria instância do EmailConfig
        email_config = EmailConfig()
        
        # Salva a configuração
        success = email_config.save_config(
            smtp_server=data.get('smtp_server'),
            smtp_port=int(data.get('smtp_port')),
            email=data.get('email'),
            password=data.get('password'),
            use_ssl=data.get('use_ssl', True)
        )
        
        if success:
            return jsonify({'success': True, 'message': 'Configuração salva com sucesso'})
        else:
            return jsonify({'success': False, 'message': 'Erro ao salvar configuração'}), 500
        
    except Exception as e:
        return jsonify({'success': False, 'message': f'Erro ao salvar configuração: {str(e)}'}), 500

@email_bp.route('/test-config', methods=['POST'])
def test_email_config():
    """Testa a configuração de email"""
    try:
        data = request.get_json()
        
        # Valida campos obrigatórios
        required_fields = ['smtp_server', 'smtp_port', 'email', 'password']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'success': False, 'message': f'Campo {field} é obrigatório'}), 400
        
        # Cria instância do EmailConfig
        email_config = EmailConfig()
        
        # Testa a conexão
        success, message = email_config.test_connection(
            smtp_server=data.get('smtp_server'),
            smtp_port=int(data.get('smtp_port')),
            email=data.get('email'),
            password=data.get('password'),
            use_ssl=data.get('use_ssl', True)
        )
        
        if success:
            return jsonify({'success': True, 'message': message})
        else:
            return jsonify({'success': False, 'message': message}), 400
        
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
        email_config = EmailConfig()
        config = email_config.get_config()
        
        if not config:
            return jsonify({'success': False, 'message': 'Configuração de email não encontrada. Configure primeiro.'}), 400
        
        # Prepara o email
        msg = MIMEMultipart('alternative')
        msg['Subject'] = f'Relatório de Configuração Ponto-Folha - {company_name}'
        msg['From'] = config['email']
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
        if config['use_ssl']:
            context = ssl.create_default_context()
            server = smtplib.SMTP_SSL(config['smtp_server'], config['smtp_port'], context=context)
        else:
            server = smtplib.SMTP(config['smtp_server'], config['smtp_port'])
            server.starttls()
        
        server.login(config['email'], config['password'])
        server.send_message(msg)
        server.quit()
        
        return jsonify({'success': True, 'message': f'Relatório enviado com sucesso para {recipient_email}'})
        
    except Exception as e:
        return jsonify({'success': False, 'message': f'Erro ao enviar email: {str(e)}'}), 500

