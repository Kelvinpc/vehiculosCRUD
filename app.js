require("dotenv").config();
const express = require("express");
const pool = require("./db");
const app = express();
app.use(express.json());

// http://localhost:3000
const port = process.env.PORT || 3000;

const handDbError = (res, error) => {
  console.error("Error de acceso BD:", error);
  res.status(500), json({ error: "Error interno en el servidor" });
};

//VERBOS
//GET(Consulta)
//req = requiere (requerimiento, consulta, solicitud)
//res = response(respuesta,resultado obteniedo(JSON))
app.get("/vehiculos", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM vehiculos"); //Matriz(arreglo[arreglo])
    res.status(200).json(rows);
  } catch (error) {
    handDbError(res, error);
  }
});

//POST(Inserción)
app.post("/vehiculos", async (req, res) => {
  const { marca, modelo, color, precio, placa } = req.body;

  //Todos los datos son obligatorios
  if (!marca || !modelo || !color || !precio || !placa) {
    //No se podra realizar el registro
    return res.status(400).json({ error: "Todos los campos son necesarios" });
  }

  try {
    const [result] = await pool.query(
      "INSERT INTO vehiculos (marca, modelo, color, precio, placa)VALUES(?,?,?,?,?)",
      [marca, modelo, color, precio, placa]
    ); //Matriz(arreglo[arreglo])

    //conseguir primarykey
    const id = result.insertId;
    res.status(200).json({ id: id });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status((409).json({ error: "La placa ya existe" }));
    }
    handDbError(res, error);
  }
});

//PUT(Actualizar)
app.put("/vehiculos/:id", async (req, res) => {
  const { id } = req.params; //URL |EndPoint || http://localhost:3000/vehiculos/5(id del registro)
  const { marca, modelo, color, precio, placa } = req.body;

  //Todos los datos son obligatorios
  if (!marca || !modelo || !color || !precio || !placa) {
    //No se podra realizar el registro
    return res.status(400).json({ error: "Todos los campos son necesarios" });
  }

  try {
    const [result] = await pool.query(
      "UPDATE vehiculos SET marca = ?, modelo = ?, color = ?, precio = ?, placa = ? WHERE id = ?",
      [marca, modelo, color, precio, placa, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Vehículo no existe" });
    }

    res.status(200).json({ message: "Vehículo actualizado" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status((409).json({ error: "La placa ya existe" }));
    }
    handDbError(res, error);
  }
});

//DELETE(Eliminacion)
app.delete("/vehiculos/:id", async (req, res) => {
  const { id } = req.params; //URL |EndPoint || http://localhost:3000/vehiculos/5(id del registro)

  try {
    const [result] = await pool.query("DELETE FROM vehiculos WHERE id = ?", [
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Vehículo no existe imposible eliminar",
      });
    }

    res.status(200).json({ success: true, message: "Vehículo eliminado" });
  } catch (error) {
    handDbError(res, error);
  }
});
//Iniciar servidor
app.listen(port, () => {
  console.log(`Servidor iniciado en http://localhost:${port}`);
});
