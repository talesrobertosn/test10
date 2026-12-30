-- As questões deste banco são só para quem tem cadastro. A correção de uma questão leva o texto dela: não sai para visitante.
revoke execute on function public.ped_edicoes(), public.ped_edicao_comentario(text) from public, anon;
