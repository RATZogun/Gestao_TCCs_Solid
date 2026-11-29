import { Title } from '@solidjs/meta';
import { useNavigate } from '@solidjs/router';
import { FormTcc } from '../../components/FormTcc';

export default function NovoTcc() {
  const navigate = useNavigate();
  return (
    <div class="pagina" style={{ 'max-width': '980px' }}>
      <Title>Novo TCC · Gestão de TCCs</Title>
      <div>
        <div class="migalhas"><a href="/tccs">TCCs</a> / Novo</div>
        <h1>Cadastrar TCC</h1>
      </div>
      <FormTcc onSalvo={(t) => navigate(`/tccs/${t.id}`)} onCancelar={() => navigate('/tccs')} />
    </div>
  );
}
