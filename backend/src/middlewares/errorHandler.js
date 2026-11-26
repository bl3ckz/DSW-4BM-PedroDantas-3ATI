export function errorHandler(err, _req, res, _next) {
  const prismaStatus = { P2002: 409, P2025: 404, P2003: 409, P2014: 409 }[err.code];
  const status = err.status || prismaStatus || 500;
  if (status === 500) console.error(err);
  const messages = { P2002: "Já existe um registro com esses dados.", P2025: "Registro não encontrado.", P2003: "A operação viola uma relação de dados existente.", P2014: "A operação viola uma relação de dados existente." };
  res.status(status).json({ success: false, message: status === 500 ? "Erro interno do servidor." : (messages[err.code] || err.message) });
}
