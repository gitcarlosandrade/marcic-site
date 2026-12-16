// Formato único do resultado de uma verificação.
// `pending` = o artefato que ela confere ainda não existe; no modo de publicação isso reprova.
export const ok = (name, notes = []) => ({ name, status: "ok", problems: [], notes });
export const fail = (name, problems, notes = []) => ({ name, status: "fail", problems, notes });
export const pending = (name, why) => ({ name, status: "pending", problems: [], notes: [why] });
