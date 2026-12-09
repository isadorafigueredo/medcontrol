import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/Logo';

export const metadata: Metadata = {
  title: 'Política de Privacidade · MedControl',
  description: 'Como o MedControl coleta, usa e protege os seus dados.',
};

const CONTATO = 'privacidade@medicamentocontrol.com.br';
const ATUALIZADA_EM = '9 de dezembro de 2026';

function Secao({ id, titulo, children }: { id: string; titulo: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6">
      <h2 className="text-2xl font-bold text-primary-darker">{titulo}</h2>
      <div className="mt-3 space-y-3 text-base leading-relaxed text-on-surface">{children}</div>
    </section>
  );
}

function Lista({ itens }: { itens: React.ReactNode[] }) {
  return (
    <ul className="space-y-2">
      {itens.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

const SUMARIO = [
  ['resumo', 'Resumo'],
  ['quem-somos', '1. Quem somos'],
  ['dados', '2. Quais dados coletamos'],
  ['finalidades', '3. Para que usamos os dados'],
  ['bases-legais', '4. Bases legais'],
  ['compartilhamento', '5. Com quem os dados são compartilhados'],
  ['internacional', '6. Transferência internacional'],
  ['retencao', '7. Por quanto tempo guardamos'],
  ['seguranca', '8. Segurança'],
  ['direitos', '9. Seus direitos'],
  ['cookies', '10. Cookies'],
  ['menores', '11. Crianças e adolescentes'],
  ['alteracoes', '12. Alterações desta política'],
  ['contato', '13. Contato'],
] as const;

export default function PrivacidadePage() {
  return (
    <main className="min-h-screen px-4 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/" aria-label="Voltar ao MedControl">
            <Logo />
          </Link>
          <Link href="/" className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-primary-dark hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Voltar ao MedControl
          </Link>
        </div>

        <header className="mt-8 rounded-2xl bg-[linear-gradient(135deg,#3e5a1e_0%,#557a2b_60%,#6f9440_100%)] p-6 text-white shadow-floating sm:p-9">
          <p className="flex items-center gap-2 text-base font-medium text-primary-light">
            <ShieldCheck className="h-5 w-5" aria-hidden /> Seus dados, seu controle
          </p>
          <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-4xl">Política de Privacidade</h1>
          <p className="mt-2 text-base text-white/80">Última atualização: {ATUALIZADA_EM}</p>
        </header>

        <nav aria-label="Sumário" className="cartao mt-6 p-5 sm:p-7">
          <h2 className="text-lg font-semibold">Nesta página</h2>
          <ol className="mt-3 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
            {SUMARIO.map(([id, rotulo]) => (
              <li key={id}>
                <a href={`#${id}`} className="text-base text-primary-dark underline-offset-2 hover:underline">
                  {rotulo}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="cartao mt-6 space-y-10 p-5 sm:p-9">
          <Secao id="resumo" titulo="Resumo">
            <div className="rounded-lg bg-primary-soft p-5">
              <Lista
                itens={[
                  'O MedControl guarda os dados que você informa para controlar seus medicamentos e avisar antes que acabem.',
                  'Informações sobre medicamentos são dados de saúde. Só as tratamos com o seu consentimento, dado ao criar a conta.',
                  'Não vendemos seus dados, não mostramos anúncios e não usamos ferramentas de rastreamento ou publicidade.',
                  'Só você altera os seus registros. Outras pessoas só veem seus medicamentos se você as adicionar em "Pessoas".',
                  'Você pode corrigir seus dados ou excluir sua conta a qualquer momento, na página Perfil.',
                ]}
              />
            </div>
          </Secao>

          <Secao id="quem-somos" titulo="1. Quem somos">
            <p>
              O MedControl (<strong>medicamentocontrol.com.br</strong>) é um serviço gratuito para organizar o estoque
              de medicamentos de uso contínuo, calcular quando cada um vai acabar e enviar lembretes por e-mail. Para os
              fins da Lei Geral de Proteção de Dados (Lei nº 13.709/2018, a &ldquo;LGPD&rdquo;), o MedControl é o{' '}
              <strong>controlador</strong> dos dados pessoais tratados no serviço.
            </p>
            <p>
              Para qualquer assunto sobre seus dados, fale conosco pelo e-mail{' '}
              <a href={`mailto:${CONTATO}`} className="font-semibold text-primary-dark underline">{CONTATO}</a>.
            </p>
          </Secao>

          <Secao id="dados" titulo="2. Quais dados coletamos">
            <p>Coletamos apenas o necessário para o serviço funcionar:</p>
            <Lista
              itens={[
                <><strong>Dados da conta:</strong> nome, e-mail e senha. A senha é guardada de forma criptografada e nem nós conseguimos vê-la.</>,
                <><strong>Dados dos medicamentos (dados de saúde):</strong> nome do medicamento, dosagem, quantidade em estoque, comprimidos por cartela, consumo diário, horário de tomar, data e validade da receita.</>,
                <><strong>Histórico de estoque:</strong> descontos automáticos, reposições e ajustes, com data e hora.</>,
                <><strong>Configurações de lembretes:</strong> com quantos dias de antecedência você quer ser avisado e o registro dos avisos já enviados.</>,
                <><strong>Pessoas que acompanham você:</strong> a ligação entre a sua conta e as contas que você convidou para ver seus medicamentos, e se cada convite já foi aceito.</>,
                <><strong>Registro de e-mails de cadastro, convite e recuperação de senha:</strong> o endereço e a hora de cada um desses e-mails enviados e, para os convites, qual conta convidou, para impedir envios em excesso. Fica guardado por no máximo 2 dias.</>,
                <><strong>Preferências de perfil:</strong> o avatar escolhido entre as artes do MedControl. Não pedimos nem guardamos fotos.</>,
                <><strong>Dados técnicos:</strong> para manter o serviço seguro e funcionando, os provedores de hospedagem registram automaticamente informações como endereço IP, data e hora de acesso e tipo de navegador.</>,
              ]}
            />
            <p>
              Não coletamos documentos, endereço, telefone, localização nem dados de pagamento.
            </p>
          </Secao>

          <Secao id="finalidades" titulo="3. Para que usamos os dados">
            <Lista
              itens={[
                'Criar e manter sua conta e permitir que você entre no MedControl.',
                'Calcular o estoque, descontar o consumo diário automaticamente e prever quando cada medicamento vai acabar.',
                'Enviar lembretes por e-mail sobre estoque baixo, estoque zerado e validade de receitas.',
                'Mostrar seus medicamentos, apenas para leitura, às pessoas que você adicionar em "Pessoas", que também recebem os seus lembretes.',
                'Proteger o serviço contra acessos indevidos, abusos e falhas.',
                'Cumprir obrigações legais, quando houver.',
              ]}
            />
            <p>
              Não usamos seus dados para publicidade nem para criar perfis de comportamento, e não tomamos decisões
              automatizadas que afetem seus direitos.
            </p>
          </Secao>

          <Secao id="bases-legais" titulo="4. Bases legais">
            <Lista
              itens={[
                <><strong>Dados de saúde (medicamentos e histórico):</strong> seu consentimento específico e destacado, dado ao criar a conta (art. 11, I, da LGPD). Você pode revogá-lo a qualquer momento excluindo sua conta.</>,
                <><strong>Dados da conta e envio de lembretes:</strong> a execução do serviço que você pediu ao se cadastrar (art. 7º, V).</>,
                <><strong>Dados técnicos e de segurança:</strong> o legítimo interesse em manter o serviço seguro (art. 7º, IX) e o cumprimento de obrigação legal, quando aplicável (art. 7º, II).</>,
              ]}
            />
          </Secao>

          <Secao id="compartilhamento" titulo="5. Com quem os dados são compartilhados">
            <p>Seus dados nunca são vendidos. Eles são compartilhados apenas nestes casos:</p>
            <Lista
              itens={[
                <><strong>Pessoas que você autorizar:</strong> quem você convidar em &ldquo;Pessoas&rdquo; recebe um e-mail com o seu nome e, depois de aceitar o convite, vê seus medicamentos, o histórico, seu nome e seu avatar, e recebe seus lembretes por e-mail, sem poder alterar nada. Antes de aceitar, a pessoa não vê nada. Você pode tirar esse acesso quando quiser. Da mesma forma, quem adicionar você verá seu nome, e-mail e avatar na lista de pessoas.</>,
                <><strong>Quando você escolhe compartilhar:</strong> o botão &ldquo;Pedir ajuda&rdquo; prepara uma mensagem com os medicamentos que estão acabando. Ela só é enviada se você escolher um aplicativo e um destinatário, e o envio segue as regras desse aplicativo.</>,
                <><strong>Fornecedores que operam o serviço</strong> em nosso nome, que só podem usar os dados para prestar o serviço contratado:
                  <ul className="mt-2 space-y-1 pl-4">
                    <li>· <strong>Supabase</strong>: banco de dados e login (onde ficam sua conta e seus registros);</li>
                    <li>· <strong>Vercel</strong>: hospedagem do site;</li>
                    <li>· <strong>Resend</strong>: envio dos e-mails de lembrete, que contêm o nome do medicamento e a previsão de término, e dos e-mails de confirmação de cadastro, de convite (que contêm o nome de quem convidou) e de recuperação de senha.</li>
                  </ul>
                </>,
                <><strong>Autoridades:</strong> quando exigido por lei ou por ordem judicial.</>,
              ]}
            />
          </Secao>

          <Secao id="internacional" titulo="6. Transferência internacional">
            <p>
              Os fornecedores citados acima podem armazenar e processar dados em servidores localizados fora do Brasil,
              como nos Estados Unidos. Essas transferências são feitas para que o serviço funcione, com fornecedores que
              adotam padrões reconhecidos de segurança e proteção de dados, conforme o art. 33 da LGPD.
            </p>
          </Secao>

          <Secao id="retencao" titulo="7. Por quanto tempo guardamos">
            <Lista
              itens={[
                'Enquanto sua conta existir, guardamos seus dados para o serviço funcionar.',
                'Ao excluir um medicamento, ele e o histórico dele são apagados.',
                'Ao excluir sua conta, apagamos seu perfil, seus medicamentos, o histórico, os lembretes e os acessos ligados a você.',
                'O registro de e-mails de cadastro, convite e recuperação de senha é apagado automaticamente em até 2 dias.',
                'Registros técnicos e cópias de segurança dos fornecedores podem permanecer por um período limitado, até serem eliminados nos ciclos normais deles.',
              ]}
            />
          </Secao>

          <Secao id="seguranca" titulo="8. Segurança">
            <Lista
              itens={[
                'Todo o tráfego entre seu aparelho e o MedControl é criptografado (HTTPS).',
                'Senhas são armazenadas de forma criptografada.',
                'O banco de dados tem regras de acesso que garantem que cada conta só veja os próprios dados e os que foram compartilhados com ela.',
                'Chaves de acesso administrativas ficam apenas nos servidores, nunca no navegador.',
              ]}
            />
            <p>
              Nenhum sistema é totalmente imune a falhas. Se ocorrer um incidente de segurança que possa causar risco
              ou dano relevante, avisaremos as pessoas afetadas e a Autoridade Nacional de Proteção de Dados (ANPD),
              como determina a lei. Use uma senha forte e não a compartilhe.
            </p>
          </Secao>

          <Secao id="direitos" titulo="9. Seus direitos">
            <p>Pela LGPD (art. 18), você pode:</p>
            <Lista
              itens={[
                'confirmar se tratamos seus dados e acessá-los: tudo o que você cadastrou aparece no próprio MedControl;',
                'corrigir dados incompletos ou desatualizados: edite seus medicamentos e, em Perfil, seu nome;',
                'pedir a eliminação dos dados e revogar o consentimento: use "Excluir minha conta", em Perfil;',
                'pedir uma cópia dos seus dados (portabilidade);',
                'saber com quem seus dados são compartilhados (veja a seção 5);',
                'pedir a anonimização ou o bloqueio de dados desnecessários;',
                'apresentar reclamação à ANPD (gov.br/anpd).',
              ]}
            />
            <p>
              Para qualquer pedido que não possa ser feito no próprio MedControl, escreva para{' '}
              <a href={`mailto:${CONTATO}`} className="font-semibold text-primary-dark underline">{CONTATO}</a> usando
              o e-mail da sua conta. Responderemos em até 15 dias.
            </p>
          </Secao>

          <Secao id="cookies" titulo="10. Cookies">
            <p>
              Usamos apenas cookies <strong>essenciais</strong>, que mantêm você conectado à sua conta. Sem eles, o
              login não funciona. Não usamos cookies de publicidade, de análise ou de terceiros para rastreamento.
            </p>
          </Secao>

          <Secao id="menores" titulo="11. Crianças e adolescentes">
            <p>
              O MedControl é destinado a maiores de 18 anos. O controle dos medicamentos de crianças e adolescentes deve
              ser feito pelos pais ou responsáveis legais, na conta deles.
            </p>
          </Secao>

          <Secao id="alteracoes" titulo="12. Alterações desta política">
            <p>
              Podemos atualizar esta política para refletir mudanças no serviço ou na lei. A data da última
              atualização fica no topo da página. Se uma mudança for relevante, avisaremos pelo próprio MedControl ou
              por e-mail.
            </p>
          </Secao>

          <Secao id="contato" titulo="13. Contato">
            <p>
              Dúvidas, pedidos ou reclamações sobre privacidade:{' '}
              <a href={`mailto:${CONTATO}`} className="font-semibold text-primary-dark underline">{CONTATO}</a>.
            </p>
          </Secao>
        </article>

        <p className="mt-8 text-center text-sm text-on-surface-variant">
          MedControl · <Link href="/" className="underline">medicamentocontrol.com.br</Link>
        </p>
      </div>
    </main>
  );
}
