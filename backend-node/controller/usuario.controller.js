const db = require('../db/db');

// Registrar usuario
const registrarUsuario = async (req, res) => {
  const { nombre, usuario, password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    return res.status(400).json({ error: "Las contraseñas no coinciden" });
  }

  try {
    const result = await db.query(
      `INSERT INTO usuarios (nombre, usuario, password) VALUES ($1, $2, $3) RETURNING id_usuario`,
      [nombre, usuario, password]
    );
    res.json({ mensaje: "Usuario registrado correctamente", id_usuario: result.rows[0].id_usuario });
  } catch (error) {
    if (error.code === '23505') { // Unique violation
      return res.status(400).json({ error: "El nombre de usuario ya existe" });
    }
    console.error("Error al registrar usuario:", error);
    res.status(500).json({ error: "Error en el servidor" });
  }
};

// Login usuario
const loginUsuario = async (req, res) => {
  const { usuario, password } = req.body;

  try {
    const result = await db.query(
      `SELECT * FROM usuarios WHERE usuario = $1 AND password = $2`,
      [usuario, password]
    );

    if (result.rows.length > 0) {
      res.json({ mensaje: "Login exitoso", usuario: result.rows[0] });
    } else {
      res.status(401).json({ error: "Credenciales incorrectas" });
    }
  } catch (error) {
    console.error("Error al iniciar sesión:", error);
    res.status(500).json({ error: "Error en el servidor" });
  }
};

module.exports = {
  registrarUsuario,
  loginUsuario
};
