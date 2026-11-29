import { Title } from '@solidjs/meta';
import type { RouteDefinition } from '@solidjs/router';
import { httpStatus } from '@solidjs/web';
import { Vazio } from '../components/Comuns';

export const route = {
  preload: () => httpStatus(404),
} satisfies RouteDefinition;

export default function NaoEncontrada() {
  return (
    <div class="pagina">
      <Title>Página não encontrada · Gestão de TCCs</Title>
      <div class="cartao">
        <Vazio titulo="Página não encontrada">
          <p class="secundario">O endereço não existe ou o registro foi excluído.</p>
          <a class="btn btn-primario" href="/">Voltar ao painel</a>
        </Vazio>
      </div>
    </div>
  );
}
