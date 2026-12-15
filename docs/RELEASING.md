# CI e publicação no npm

O workflow [publish.yml](../.github/workflows/publish.yml) roda em PRs para a
`main` e após atualizações na `main`. Ele verifica tipos, testes e build,
instala o tarball em aplicações com React 18 e 19 e guarda o mesmo arquivo
como artefato da execução. O CI não precisa de token.

## Habilitar publicação sem token

Em [cereja no npm](https://www.npmjs.com/package/cereja), na seção
**Settings → Trusted Publisher**, vincule GitHub Actions com:

| Campo | Valor |
| --- | --- |
| Organização | `cereja-project` |
| Repositório | `cerejaJS` |
| Workflow | `publish.yml` |
| Environment | deixe em branco |
| Ações permitidas (se exibido) | `npm publish` |

Esse vínculo autoriza um workflow específico, sem armazenar token no GitHub.
Veja a [documentação do npm](https://docs.npmjs.com/trusted-publishers/).
Se um token tiver sido criado só para esta integração e não estiver em uso,
revogue-o no npm depois de configurar o vínculo.

## Publicar a candidata

1. Confirme que o workflow e o código foram integrados à `main`.
2. No GitHub Actions, abra **CI and npm release**, escolha **Run workflow**
   na `main` e informe a versão exata do pacote. Sem versão, executa só o CI.
3. Confira o digest e as tags no resultado. A publicação só atualiza `next`
   e não altera `latest`. Nenhum PR dispara publicação.

Para instalar a candidata após a confirmação: `npm install cereja@next`.
