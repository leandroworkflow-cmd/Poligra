# Lia · Tutora de idiomas com IA

App de conversação para aprender idiomas com uma tutora de IA com avatar animado. Ela fala, ouve, corrige seus erros e adapta a conversa ao seu nível.

- **Idiomas:** inglês, espanhol, francês, alemão, italiano, japonês, coreano e chinês
- **Níveis:** iniciante, básico, intermediário e avançado
- **Cenários:** conversa livre, restaurante, viagem, entrevista de emprego, compras e médico
- **Voz:** a Lia fala com a síntese de voz do navegador, e você responde falando (reconhecimento de voz) ou digitando
- **Correção:** cada resposta traz uma dica em português quando você erra, mais um botão de tradução
- **Avatar:** personagem original em SVG, que pisca, mexe a boca ao falar e muda de expressão

## Tecnologias

Next.js 15 (App Router), React 19, TypeScript e a API gratuita do Groq (modelo Llama). Não precisa de banco de dados. Qualquer provedor com API compatível com OpenAI funciona, basta trocar as variáveis de ambiente.

## Rodar localmente

```bash
npm install
cp .env.example .env.local   # coloque sua GROQ_API_KEY (grátis em console.groq.com/keys)
npm run dev
```

Abra http://localhost:3000.

## Publicar: GitHub + Vercel

1. Crie um repositório vazio no GitHub e envie o projeto:
   ```bash
   git init
   git add .
   git commit -m "Primeira versão"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/lingua-tutor.git
   git push -u origin main
   ```
2. Na Vercel, clique em **Add New > Project** e importe o repositório. O Next.js é detectado sozinho.
3. Antes de publicar, em **Environment Variables**, adicione:
   - `GROQ_API_KEY`: sua chave gratuita do Groq
   - `LLM_MODEL` (opcional): padrão `llama-3.3-70b-versatile`
4. Clique em **Deploy**. A cada `git push`, a Vercel publica de novo.

A chave fica só no servidor (rota `app/api/chat/route.ts`) e nunca vai para o navegador.

## Observações

- **Voz:** o reconhecimento de voz funciona melhor no Chrome e no Edge (e no Safari recente). Em navegadores sem suporte, o chat por texto continua funcionando. A qualidade das vozes depende do sistema do usuário.
- **Custos e abuso:** qualquer pessoa com o link consegue gastar sua cota da API. Antes de divulgar, adicione limite de requisições (por exemplo com Upstash Ratelimit ou o Vercel Firewall) e, se quiser, login.
- **Plano gratuito:** o limite do Groq é compartilhado por todos os usuários do site e pode mudar. Se aparecer erro de modelo, confira os nomes atuais em https://console.groq.com/docs/models e ajuste `LLM_MODEL`.
- **Outro provedor:** para usar OpenRouter, Mistral ou outro compatível com OpenAI, defina `LLM_BASE_URL`, `LLM_API_KEY` e `LLM_MODEL`.
- **Qualidade:** modelos gratuitos erram mais nas correções, principalmente em japonês, coreano e chinês.

## Estrutura

```
app/
  api/chat/route.ts   # chama o modelo de IA com o prompt da tutora (devolve resposta, tradução, correção e emoção)
  page.tsx            # telas de configuração e conversa, voz e microfone
  globals.css         # visual e animações
components/Avatar.tsx # avatar animado da Lia
lib/config.ts         # idiomas, níveis e cenários (edite aqui para adicionar novos)
```

## Próximos passos possíveis

Login e histórico de conversas, metas e sequência diária, vozes mais naturais (ElevenLabs ou OpenAI TTS), vocabulário salvo para revisão e relatório de erros mais frequentes.
