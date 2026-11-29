import { Title } from '@solidjs/meta';
import { useNavigate, useParams } from '@solidjs/router';
import { createMemo } from 'solid-js';
import { FormTcc } from '../../../components/FormTcc';
import { getTcc } from '../../../lib/queries';

export default function EditarTcc() {
  const params = useParams();
  const navigate = useNavigate();
  const tcc = createMemo(() => getTcc(Number(params.id)));
  return (
    <div class="pagina" style={{ 'max-width': '980px' }}>
      <Title>Editar TCC · Gestão de TCCs</Title>
      <div>
        <div class="migalhas"><a href="/tccs">TCCs</a> / <a href={`/tccs/${tcc().id}`}>{tcc().titulo}</a> / Editar</div>
        <h1>Editar TCC</h1>
      </div>
      <FormTcc inicial={tcc()} onSalvo={(t) => navigate(`/tccs/${t.id}`)} onCancelar={() => navigate(`/tccs/${tcc().id}`)} />
    </div>
  );
}
