function meController(req, res) {
  return res.status(200).json({
    message: 'Rota privada acessada com sucesso.',
    userId: req.auth.userId,
  });
}

module.exports = {
  meController,
};
