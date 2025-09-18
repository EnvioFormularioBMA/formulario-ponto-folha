import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Separator } from '@/components/ui/separator.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx'
import { Plus, Trash2, FileText, RotateCcw, Settings, Mail, Send } from 'lucide-react'
import './App.css'

function App() {
  const [formData, setFormData] = useState({
    // Dados da Empresa
    nomeEmpresa: '',
    cnpj: '',
    responsavel: '',
    dataPreenchimento: new Date().toISOString().split('T')[0],
    
    // Layout do Arquivo
    layoutObtido: '',
    localizacaoLayout: '',
    
    // Códigos de Eventos
    horaExtra50: '',
    horaExtra75: '',
    horaExtra80: '',
    horaExtra100: '',
    horaExtra120: '',
    horasFaltas: '',
    outrosPercentuais: '',
    outrosPercentuaisList: [{ percentual: '', codigo: '' }],
    
    // Código da Empresa
    codigoEmpresa: '',
    
    // Formato das Horas
    formatoHoras: '',
    
    // Adicional Noturno
    exportarNoturno: '',
    codigoNoturno: '',
    
    // Atestado
    exportarAtestado: '',
    codigoAtestado: '',
    
    // Funcionários
    statusFuncionarios: '',
    observacoesFuncionarios: '',
    
    // Outros Eventos
    outrosEventos: '',
    outrosEventosList: [{ codigo: '', descricao: '' }],
    
    // Banco de Horas
    exportarBancoHoras: '',
    codigoPositivo: '',
    codigoNegativo: ''
  })

  const [showReport, setShowReport] = useState(false)
  const [showEmailConfig, setShowEmailConfig] = useState(false)
  const [showEmailSend, setShowEmailSend] = useState(false)
  const [emailConfig, setEmailConfig] = useState({
    smtp_server: '',
    smtp_port: '',
    email: '',
    password: '',
    use_ssl: true,
    access_password: ''
  })
  const [recipientEmail, setRecipientEmail] = useState('')
  const [loading, setLoading] = useState(false)

  // ... (manter todas as funções existentes do formulário)

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleArrayChange = (arrayName, index, field, value) => {
    setFormData(prev => ({
      ...prev,
      [arrayName]: prev[arrayName].map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }))
  }

  const addArrayItem = (arrayName, template) => {
    setFormData(prev => ({
      ...prev,
      [arrayName]: [...prev[arrayName], template]
    }))
  }

  const removeArrayItem = (arrayName, index) => {
    setFormData(prev => ({
      ...prev,
      [arrayName]: prev[arrayName].filter((_, i) => i !== index)
    }))
  }

  const formatCNPJ = (value) => {
    const numbers = value.replace(/\\D/g, '')
    return numbers.replace(/(\\d{2})(\\d{3})(\\d{3})(\\d{4})(\\d{2})/, '$1.$2.$3/$4-$5')
  }

  const handleCNPJChange = (value) => {
    const formatted = formatCNPJ(value)
    handleInputChange('cnpj', formatted)
  }

  const validateForm = () => {
    const required = ['nomeEmpresa', 'cnpj', 'responsavel', 'codigoEmpresa', 'formatoHoras']
    const missing = required.filter(field => !formData[field])
    
    if (missing.length > 0) {
      alert(`Por favor, preencha os campos obrigatórios: ${missing.join(', ')}`)
      return false
    }
    
    return true
  }

  const generateReport = () => {
    if (!validateForm()) return
    setShowReport(true)
  }

  const clearForm = () => {
    if (confirm('Tem certeza que deseja limpar todos os dados do formulário?')) {
      setFormData({
        nomeEmpresa: '',
        cnpj: '',
        responsavel: '',
        dataPreenchimento: new Date().toISOString().split('T')[0],
        layoutObtido: '',
        localizacaoLayout: '',
        horaExtra50: '',
        horaExtra75: '',
        horaExtra80: '',
        horaExtra100: '',
        horaExtra120: '',
        horasFaltas: '',
        outrosPercentuais: '',
        outrosPercentuaisList: [{ percentual: '', codigo: '' }],
        codigoEmpresa: '',
        formatoHoras: '',
        exportarNoturno: '',
        codigoNoturno: '',
        exportarAtestado: '',
        codigoAtestado: '',
        statusFuncionarios: '',
        observacoesFuncionarios: '',
        outrosEventos: '',
        outrosEventosList: [{ codigo: '', descricao: '' }],
        exportarBancoHoras: '',
        codigoPositivo: '',
        codigoNegativo: ''
      })
      setShowReport(false)
    }
  }

  const printReport = () => {
    window.print()
  }

  // Novas funções para email
  const verifyAccessPassword = async (password) => {
    try {
      const response = await fetch('/api/email/verify-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      })
      const data = await response.json()
      return data.success
    } catch (error) {
      console.error('Erro ao verificar senha:', error)
      return false
    }
  }

  const saveEmailConfig = async () => {
    setLoading(true)
    try {
      const isValidPassword = await verifyAccessPassword(emailConfig.access_password)
      if (!isValidPassword) {
        alert('Senha de acesso incorreta')
        return
      }

      const response = await fetch('/api/email/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emailConfig)
      })
      
      const data = await response.json()
      if (data.success) {
        alert('Configuração salva com sucesso!')
        setShowEmailConfig(false)
      } else {
        alert(`Erro: ${data.message}`)
      }
    } catch (error) {
      alert(`Erro ao salvar configuração: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const testEmailConfig = async () => {
    setLoading(true)
    try {
      const isValidPassword = await verifyAccessPassword(emailConfig.access_password)
      if (!isValidPassword) {
        alert('Senha de acesso incorreta')
        return
      }

      const response = await fetch('/api/email/test-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emailConfig)
      })
      
      const data = await response.json()
      if (data.success) {
        alert('Configuração testada com sucesso!')
      } else {
        alert(`Erro no teste: ${data.message}`)
      }
    } catch (error) {
      alert(`Erro ao testar configuração: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const sendReportByEmail = async () => {
    if (!recipientEmail) {
      alert('Por favor, informe o email do destinatário')
      return
    }

    setLoading(true)
    try {
      // Gera o HTML do relatório
      const reportElement = document.querySelector('.report-content')
      const reportHtml = reportElement ? reportElement.innerHTML : ''

      const response = await fetch('/api/email/send-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipient_email: recipientEmail,
          report_html: reportHtml,
          company_name: formData.nomeEmpresa
        })
      })
      
      const data = await response.json()
      if (data.success) {
        alert(`Relatório enviado com sucesso para ${recipientEmail}!`)
        setShowEmailSend(false)
        setRecipientEmail('')
      } else {
        alert(`Erro ao enviar email: ${data.message}`)
      }
    } catch (error) {
      alert(`Erro ao enviar email: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  if (showReport) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto">
          <Card className="mb-6">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold text-blue-800">
                RELATÓRIO DE CONFIGURAÇÃO - EXPORTAÇÃO PONTO PARA FOLHA
              </CardTitle>
              <div className="flex justify-center gap-4 mt-4 flex-wrap">
                <Button onClick={() => setShowReport(false)} variant="outline">
                  Voltar ao Formulário
                </Button>
                <Button onClick={printReport} className="bg-green-600 hover:bg-green-700">
                  <FileText className="w-4 h-4 mr-2" />
                  Imprimir Relatório
                </Button>
                <Dialog open={showEmailSend} onOpenChange={setShowEmailSend}>
                  <DialogTrigger asChild>
                    <Button className="bg-blue-600 hover:bg-blue-700">
                      <Mail className="w-4 h-4 mr-2" />
                      Enviar por Email
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Enviar Relatório por Email</DialogTitle>
                      <DialogDescription>
                        Digite o email do destinatário para enviar o relatório
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="recipient">Email do Destinatário</Label>
                        <Input
                          id="recipient"
                          type="email"
                          value={recipientEmail}
                          onChange={(e) => setRecipientEmail(e.target.value)}
                          placeholder="consultor@empresa.com"
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          onClick={sendReportByEmail} 
                          disabled={loading}
                          className="flex-1"
                        >
                          <Send className="w-4 h-4 mr-2" />
                          {loading ? 'Enviando...' : 'Enviar'}
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={() => setShowEmailSend(false)}
                          disabled={loading}
                        >
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
          </Card>

          <Card>
            <CardContent className="p-8 space-y-6 report-content">
              {/* Dados da Empresa */}
              <div>
                <h3 className="text-lg font-semibold mb-3 text-blue-700">Dados da Empresa</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><strong>Empresa:</strong> {formData.nomeEmpresa}</div>
                  <div><strong>CNPJ:</strong> {formData.cnpj}</div>
                  <div><strong>Gerado por:</strong> {formData.responsavel}</div>
                  <div><strong>Data de Geração:</strong> {new Date(formData.dataPreenchimento).toLocaleDateString('pt-BR')}</div>
                </div>
              </div>

              <Separator />

              {/* Layout do Arquivo */}
              <div>
                <h3 className="text-lg font-semibold mb-3 text-blue-700">1. Layout do Arquivo de Importação</h3>
                <p><strong>Layout oficial do sistema da folha de pagamento obtido:</strong> {formData.layoutObtido}</p>
                {formData.layoutObtido === 'sim' && formData.localizacaoLayout && (
                  <p><strong>Localização do Layout:</strong> {formData.localizacaoLayout}</p>
                )}
              </div>

              <Separator />

              {/* Códigos de Eventos */}
              <div>
                <h3 className="text-lg font-semibold mb-3 text-blue-700">2. Códigos de Eventos da Folha (Rubricas)</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><strong>Hora Extra 50%:</strong> {formData.horaExtra50}</div>
                  <div><strong>Hora Extra 75%:</strong> {formData.horaExtra75}</div>
                  <div><strong>Hora Extra 80%:</strong> {formData.horaExtra80}</div>
                  <div><strong>Hora Extra 100%:</strong> {formData.horaExtra100}</div>
                  <div><strong>Hora Extra 120%:</strong> {formData.horaExtra120}</div>
                  <div><strong>Horas Faltas:</strong> {formData.horasFaltas}</div>
                </div>
                
                <div className="mt-4">
                  <p><strong>Outros percentuais a exportar:</strong> {formData.outrosPercentuais}</p>
                  {formData.outrosPercentuais === 'sim' && formData.outrosPercentuaisList.some(item => item.percentual || item.codigo) && (
                    <div className="mt-2">
                      <table className="w-full border border-gray-300 text-sm">
                        <thead>
                          <tr className="bg-gray-100">
                            <th className="border border-gray-300 p-2">Percentual (%)</th>
                            <th className="border border-gray-300 p-2">Código do Evento</th>
                          </tr>
                        </thead>
                        <tbody>
                          {formData.outrosPercentuaisList.filter(item => item.percentual || item.codigo).map((item, index) => (
                            <tr key={index}>
                              <td className="border border-gray-300 p-2">{item.percentual}</td>
                              <td className="border border-gray-300 p-2">{item.codigo}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              <Separator />

              {/* Código da Empresa */}
              <div>
                <h3 className="text-lg font-semibold mb-3 text-blue-700">3. Código da Empresa no Sistema Folha</h3>
                <p><strong>Código da Empresa no sistema folha:</strong> {formData.codigoEmpresa}</p>
              </div>

              <Separator />

              {/* Formato das Horas */}
              <div>
                <h3 className="text-lg font-semibold mb-3 text-blue-700">4. Formato das Horas no Arquivo</h3>
                <p><strong>Formato Selecionado:</strong> {formData.formatoHoras === 'centesimal' ? 'Centesimal (minutos de 0 a 100)' : 'Sexagesimal (minutos de 0 a 60, formato hora:minuto)'}</p>
              </div>

              <Separator />

              {/* Adicional Noturno */}
              <div>
                <h3 className="text-lg font-semibold mb-3 text-blue-700">5. Exportar Adicional Noturno?</h3>
                <p><strong>Exportar Adicional Noturno:</strong> {formData.exportarNoturno}</p>
                {formData.exportarNoturno === 'sim' && formData.codigoNoturno && (
                  <p><strong>Código do evento:</strong> {formData.codigoNoturno}</p>
                )}
              </div>

              <Separator />

              {/* Atestado */}
              <div>
                <h3 className="text-lg font-semibold mb-3 text-blue-700">6. Exportar Evento de Atestado?</h3>
                <p><strong>Exportar Evento de Atestado:</strong> {formData.exportarAtestado}</p>
                {formData.exportarAtestado === 'sim' && formData.codigoAtestado && (
                  <p><strong>Código do evento:</strong> {formData.codigoAtestado}</p>
                )}
              </div>

              <Separator />

              {/* Funcionários */}
              <div>
                <h3 className="text-lg font-semibold mb-3 text-blue-700">7. Relação de Funcionários Ativos</h3>
                <p><strong>Status do envio da lista de funcionários:</strong> {formData.statusFuncionarios}</p>
                {formData.observacoesFuncionarios && (
                  <p><strong>Observações sobre a lista:</strong> {formData.observacoesFuncionarios}</p>
                )}
              </div>

              <Separator />

              {/* Outros Eventos */}
              <div>
                <h3 className="text-lg font-semibold mb-3 text-blue-700">8. Possui Outros Eventos a Exportar?</h3>
                <p><strong>Outros eventos a exportar:</strong> {formData.outrosEventos}</p>
                {formData.outrosEventos === 'sim' && formData.outrosEventosList.some(item => item.codigo || item.descricao) && (
                  <div className="mt-2">
                    <table className="w-full border border-gray-300 text-sm">
                      <thead>
                        <tr className="bg-gray-100">
                          <th className="border border-gray-300 p-2">Código</th>
                          <th className="border border-gray-300 p-2">Descrição</th>
                        </tr>
                      </thead>
                      <tbody>
                        {formData.outrosEventosList.filter(item => item.codigo || item.descricao).map((item, index) => (
                          <tr key={index}>
                            <td className="border border-gray-300 p-2">{item.codigo}</td>
                            <td className="border border-gray-300 p-2">{item.descricao}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <Separator />

              {/* Banco de Horas */}
              <div>
                <h3 className="text-lg font-semibold mb-3 text-blue-700">9. Exportar Banco de Horas?</h3>
                <p><strong>Exportar Banco de Horas:</strong> {formData.exportarBancoHoras}</p>
                {formData.exportarBancoHoras === 'sim' && (
                  <div className="mt-2">
                    {formData.codigoPositivo && <p><strong>Código Saldo POSITIVO:</strong> {formData.codigoPositivo}</p>}
                    {formData.codigoNegativo && <p><strong>Código Saldo NEGATIVO:</strong> {formData.codigoNegativo}</p>}
                  </div>
                )}
              </div>

              <Separator />

              <div className="text-sm text-gray-600 italic">
                Este relatório foi gerado automaticamente com base nas informações fornecidas no formulário de coleta de dados. 
                Favor revisar e utilizar para a configuração do sistema BMA Ponto.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <Card className="mb-6">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-blue-800">
              Coleta de Dados - Configuração Ponto-Folha
            </CardTitle>
            <CardDescription>
              Preencha as informações abaixo para gerar o relatório de configuração para o consultor
            </CardDescription>
            <div className="flex justify-center mt-4">
              <Dialog open={showEmailConfig} onOpenChange={setShowEmailConfig}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Settings className="w-4 h-4 mr-2" />
                    Configurar Email
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Configuração de Email</DialogTitle>
                    <DialogDescription>
                      Configure as credenciais SMTP para envio de relatórios
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="access_password">Senha de Acesso</Label>
                      <Input
                        id="access_password"
                        type="password"
                        value={emailConfig.access_password}
                        onChange={(e) => setEmailConfig(prev => ({ ...prev, access_password: e.target.value }))}
                        placeholder="Digite a senha de acesso"
                      />
                    </div>
                    <div>
                      <Label htmlFor="smtp_server">Servidor SMTP</Label>
                      <Input
                        id="smtp_server"
                        value={emailConfig.smtp_server}
                        onChange={(e) => setEmailConfig(prev => ({ ...prev, smtp_server: e.target.value }))}
                        placeholder="smtp.gmail.com"
                      />
                    </div>
                    <div>
                      <Label htmlFor="smtp_port">Porta</Label>
                      <Input
                        id="smtp_port"
                        type="number"
                        value={emailConfig.smtp_port}
                        onChange={(e) => setEmailConfig(prev => ({ ...prev, smtp_port: e.target.value }))}
                        placeholder="587"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={emailConfig.email}
                        onChange={(e) => setEmailConfig(prev => ({ ...prev, email: e.target.value }))}
                        placeholder="seu@email.com"
                      />
                    </div>
                    <div>
                      <Label htmlFor="password">Senha do Email</Label>
                      <Input
                        id="password"
                        type="password"
                        value={emailConfig.password}
                        onChange={(e) => setEmailConfig(prev => ({ ...prev, password: e.target.value }))}
                        placeholder="Senha do email"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="use_ssl"
                        checked={emailConfig.use_ssl}
                        onChange={(e) => setEmailConfig(prev => ({ ...prev, use_ssl: e.target.checked }))}
                      />
                      <Label htmlFor="use_ssl">Usar SSL</Label>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        onClick={testEmailConfig} 
                        variant="outline" 
                        disabled={loading}
                        className="flex-1"
                      >
                        {loading ? 'Testando...' : 'Testar'}
                      </Button>
                      <Button 
                        onClick={saveEmailConfig} 
                        disabled={loading}
                        className="flex-1"
                      >
                        {loading ? 'Salvando...' : 'Salvar'}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
        </Card>

        <div className="space-y-6">
          {/* Resto do formulário permanece igual... */}
          {/* Dados da Empresa */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg text-blue-700">Dados da Empresa</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="nomeEmpresa">Nome da Empresa *</Label>
                  <Input
                    id="nomeEmpresa"
                    value={formData.nomeEmpresa}
                    onChange={(e) => handleInputChange('nomeEmpresa', e.target.value)}
                    placeholder="Digite o nome da empresa"
                  />
                </div>
                <div>
                  <Label htmlFor="cnpj">CNPJ *</Label>
                  <Input
                    id="cnpj"
                    value={formData.cnpj}
                    onChange={(e) => handleCNPJChange(e.target.value)}
                    placeholder="XX.XXX.XXX/XXXX-XX"
                    maxLength={18}
                  />
                </div>
                <div>
                  <Label htmlFor="responsavel">Responsável pelo Preenchimento *</Label>
                  <Input
                    id="responsavel"
                    value={formData.responsavel}
                    onChange={(e) => handleInputChange('responsavel', e.target.value)}
                    placeholder="Nome do responsável"
                  />
                </div>
                <div>
                  <Label htmlFor="dataPreenchimento">Data do Preenchimento</Label>
                  <Input
                    id="dataPreenchimento"
                    type="date"
                    value={formData.dataPreenchimento}
                    onChange={(e) => handleInputChange('dataPreenchimento', e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Layout do Arquivo */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg text-blue-700">1. Layout do Arquivo de Importação</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>O Layout oficial do sistema da folha de pagamento foi obtido?</Label>
                <RadioGroup
                  value={formData.layoutObtido}
                  onValueChange={(value) => handleInputChange('layoutObtido', value)}
                  className="flex gap-6 mt-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="sim" id="layout-sim" />
                    <Label htmlFor="layout-sim">Sim</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="nao" id="layout-nao" />
                    <Label htmlFor="layout-nao">Não</Label>
                  </div>
                </RadioGroup>
              </div>
              {formData.layoutObtido === 'sim' && (
                <div>
                  <Label htmlFor="localizacaoLayout">Localização do Layout</Label>
                  <Input
                    id="localizacaoLayout"
                    value={formData.localizacaoLayout}
                    onChange={(e) => handleInputChange('localizacaoLayout', e.target.value)}
                    placeholder="Ex: Anexo, Pasta X, Manual Y"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Códigos de Eventos */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg text-blue-700">2. Códigos de Eventos da Folha (Rubricas)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="horaExtra50">Hora Extra 50%</Label>
                  <Input
                    id="horaExtra50"
                    value={formData.horaExtra50}
                    onChange={(e) => handleInputChange('horaExtra50', e.target.value)}
                    placeholder="Código"
                  />
                </div>
                <div>
                  <Label htmlFor="horaExtra75">Hora Extra 75%</Label>
                  <Input
                    id="horaExtra75"
                    value={formData.horaExtra75}
                    onChange={(e) => handleInputChange('horaExtra75', e.target.value)}
                    placeholder="Código"
                  />
                </div>
                <div>
                  <Label htmlFor="horaExtra80">Hora Extra 80%</Label>
                  <Input
                    id="horaExtra80"
                    value={formData.horaExtra80}
                    onChange={(e) => handleInputChange('horaExtra80', e.target.value)}
                    placeholder="Código"
                  />
                </div>
                <div>
                  <Label htmlFor="horaExtra100">Hora Extra 100%</Label>
                  <Input
                    id="horaExtra100"
                    value={formData.horaExtra100}
                    onChange={(e) => handleInputChange('horaExtra100', e.target.value)}
                    placeholder="Código"
                  />
                </div>
                <div>
                  <Label htmlFor="horaExtra120">Hora Extra 120%</Label>
                  <Input
                    id="horaExtra120"
                    value={formData.horaExtra120}
                    onChange={(e) => handleInputChange('horaExtra120', e.target.value)}
                    placeholder="Código"
                  />
                </div>
                <div>
                  <Label htmlFor="horasFaltas">Horas Faltas</Label>
                  <Input
                    id="horasFaltas"
                    value={formData.horasFaltas}
                    onChange={(e) => handleInputChange('horasFaltas', e.target.value)}
                    placeholder="Código"
                  />
                </div>
              </div>

              <div className="mt-6">
                <Label>Possui outros percentuais de hora extra a exportar?</Label>
                <RadioGroup
                  value={formData.outrosPercentuais}
                  onValueChange={(value) => handleInputChange('outrosPercentuais', value)}
                  className="flex gap-6 mt-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="sim" id="outros-sim" />
                    <Label htmlFor="outros-sim">Sim</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="nao" id="outros-nao" />
                    <Label htmlFor="outros-nao">Não</Label>
                  </div>
                </RadioGroup>
              </div>

              {formData.outrosPercentuais === 'sim' && (
                <div className="mt-4">
                  <Label className="text-sm font-medium">Outros Percentuais</Label>
                  <div className="space-y-2 mt-2">
                    {formData.outrosPercentuaisList.map((item, index) => (
                      <div key={index} className="flex gap-2 items-center">
                        <Input
                          placeholder="Percentual (%)"
                          value={item.percentual}
                          onChange={(e) => handleArrayChange('outrosPercentuaisList', index, 'percentual', e.target.value)}
                          className="w-32"
                        />
                        <Input
                          placeholder="Código do Evento"
                          value={item.codigo}
                          onChange={(e) => handleArrayChange('outrosPercentuaisList', index, 'codigo', e.target.value)}
                          className="flex-1"
                        />
                        {formData.outrosPercentuaisList.length > 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeArrayItem('outrosPercentuaisList', index)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => addArrayItem('outrosPercentuaisList', { percentual: '', codigo: '' })}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Adicionar Mais
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Código da Empresa */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg text-blue-700">3. Código da Empresa no Sistema da Folha</CardTitle>
            </CardHeader>
            <CardContent>
              <div>
                <Label htmlFor="codigoEmpresa">Código da Empresa no sistema folha *</Label>
                <Input
                  id="codigoEmpresa"
                  value={formData.codigoEmpresa}
                  onChange={(e) => handleInputChange('codigoEmpresa', e.target.value)}
                  placeholder="Digite o código da empresa"
                />
              </div>
            </CardContent>
          </Card>

          {/* Formato das Horas */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg text-blue-700">4. Formato das Horas no Arquivo</CardTitle>
            </CardHeader>
            <CardContent>
              <Label>Formato das Horas *</Label>
              <RadioGroup
                value={formData.formatoHoras}
                onValueChange={(value) => handleInputChange('formatoHoras', value)}
                className="mt-2 space-y-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="centesimal" id="centesimal" />
                  <Label htmlFor="centesimal">Centesimal (minutos de 0 a 100)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="sexagesimal" id="sexagesimal" />
                  <Label htmlFor="sexagesimal">Sexagesimal (minutos de 0 a 60, formato hora:minuto)</Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Adicional Noturno */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg text-blue-700">5. Exportar Adicional Noturno?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Exportar Adicional Noturno?</Label>
                <RadioGroup
                  value={formData.exportarNoturno}
                  onValueChange={(value) => handleInputChange('exportarNoturno', value)}
                  className="flex gap-6 mt-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="sim" id="noturno-sim" />
                    <Label htmlFor="noturno-sim">Sim</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="nao" id="noturno-nao" />
                    <Label htmlFor="noturno-nao">Não</Label>
                  </div>
                </RadioGroup>
              </div>
              {formData.exportarNoturno === 'sim' && (
                <div>
                  <Label htmlFor="codigoNoturno">Código do evento para Adicional Noturno</Label>
                  <Input
                    id="codigoNoturno"
                    value={formData.codigoNoturno}
                    onChange={(e) => handleInputChange('codigoNoturno', e.target.value)}
                    placeholder="Digite o código"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Atestado */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg text-blue-700">6. Exportar Evento de Atestado?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Exportar Evento de Atestado?</Label>
                <RadioGroup
                  value={formData.exportarAtestado}
                  onValueChange={(value) => handleInputChange('exportarAtestado', value)}
                  className="flex gap-6 mt-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="sim" id="atestado-sim" />
                    <Label htmlFor="atestado-sim">Sim</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="nao" id="atestado-nao" />
                    <Label htmlFor="atestado-nao">Não</Label>
                  </div>
                </RadioGroup>
              </div>
              {formData.exportarAtestado === 'sim' && (
                <div>
                  <Label htmlFor="codigoAtestado">Código do evento para Atestado</Label>
                  <Input
                    id="codigoAtestado"
                    value={formData.codigoAtestado}
                    onChange={(e) => handleInputChange('codigoAtestado', e.target.value)}
                    placeholder="Digite o código"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Funcionários */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg text-blue-700">7. Relação de Funcionários Ativos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="statusFuncionarios">Status do envio da lista atualizada (Nome, Matrícula, CPF opcional)</Label>
                <Input
                  id="statusFuncionarios"
                  value={formData.statusFuncionarios}
                  onChange={(e) => handleInputChange('statusFuncionarios', e.target.value)}
                  placeholder="Ex: Enviada, Aguardando, Não aplicável"
                />
              </div>
              <div>
                <Label htmlFor="observacoesFuncionarios">Observações sobre a lista</Label>
                <Textarea
                  id="observacoesFuncionarios"
                  value={formData.observacoesFuncionarios}
                  onChange={(e) => handleInputChange('observacoesFuncionarios', e.target.value)}
                  placeholder="Detalhes adicionais sobre a lista de funcionários"
                />
              </div>
            </CardContent>
          </Card>

          {/* Outros Eventos */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg text-blue-700">8. Possui Outros Eventos a Exportar?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Possui outros eventos a exportar?</Label>
                <RadioGroup
                  value={formData.outrosEventos}
                  onValueChange={(value) => handleInputChange('outrosEventos', value)}
                  className="flex gap-6 mt-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="sim" id="eventos-sim" />
                    <Label htmlFor="eventos-sim">Sim</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="nao" id="eventos-nao" />
                    <Label htmlFor="eventos-nao">Não</Label>
                  </div>
                </RadioGroup>
              </div>

              {formData.outrosEventos === 'sim' && (
                <div className="mt-4">
                  <Label className="text-sm font-medium">Outros Eventos</Label>
                  <div className="space-y-2 mt-2">
                    {formData.outrosEventosList.map((item, index) => (
                      <div key={index} className="flex gap-2 items-center">
                        <Input
                          placeholder="Código"
                          value={item.codigo}
                          onChange={(e) => handleArrayChange('outrosEventosList', index, 'codigo', e.target.value)}
                          className="w-32"
                        />
                        <Input
                          placeholder="Descrição"
                          value={item.descricao}
                          onChange={(e) => handleArrayChange('outrosEventosList', index, 'descricao', e.target.value)}
                          className="flex-1"
                        />
                        {formData.outrosEventosList.length > 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeArrayItem('outrosEventosList', index)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => addArrayItem('outrosEventosList', { codigo: '', descricao: '' })}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Adicionar Mais
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Banco de Horas */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg text-blue-700">9. Exportar Banco de Horas?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Exportar Banco de Horas?</Label>
                <RadioGroup
                  value={formData.exportarBancoHoras}
                  onValueChange={(value) => handleInputChange('exportarBancoHoras', value)}
                  className="flex gap-6 mt-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="sim" id="banco-sim" />
                    <Label htmlFor="banco-sim">Sim</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="nao" id="banco-nao" />
                    <Label htmlFor="banco-nao">Não</Label>
                  </div>
                </RadioGroup>
              </div>
              {formData.exportarBancoHoras === 'sim' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="codigoPositivo">Código do evento para Saldo POSITIVO a pagar</Label>
                    <Input
                      id="codigoPositivo"
                      value={formData.codigoPositivo}
                      onChange={(e) => handleInputChange('codigoPositivo', e.target.value)}
                      placeholder="Digite o código"
                    />
                  </div>
                  <div>
                    <Label htmlFor="codigoNegativo">Código do evento para Saldo NEGATIVO a descontar</Label>
                    <Input
                      id="codigoNegativo"
                      value={formData.codigoNegativo}
                      onChange={(e) => handleInputChange('codigoNegativo', e.target.value)}
                      placeholder="Digite o código"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Botões de Ação */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  onClick={generateReport}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Gerar Relatório para Consultor
                </Button>
                <Button 
                  onClick={clearForm}
                  variant="outline"
                  className="px-8 py-2"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Limpar Formulário
                </Button>
              </div>
              <div className="text-center mt-4">
                <Badge variant="secondary" className="text-xs">
                  * Campos obrigatórios
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default App

