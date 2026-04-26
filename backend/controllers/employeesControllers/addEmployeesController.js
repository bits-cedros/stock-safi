
const db = require('../../db/db');

// Ruta para agregar múltiples productos
const addEmployees = async (req, res) => {
  const employees = req.body.newEmployees;
  console.log(employees);

  try {
    const duplicates = [];

    // Verificar duplicados
    for (const employee of employees) {
      const [existing] = await db.query(
        'SELECT * FROM personal WHERE ci = ?',
        [employee.ci]
      );

      // Si nombre ya existe, se agrega a duplicates
      if (existing.length > 0) {
        const duplicateInfo = {};

        // Verificar si es duplicado solo de nombre
        if (existing.some(item => item.ci === employee.ci)) {
          duplicateInfo.ci = employee.ci;
        }

        // Si hay duplicados, añadir a la lista
        if (Object.keys(duplicateInfo).length > 0) {
          duplicates.push(duplicateInfo);
        }
      }
    }

    // Si hay duplicados, retornar un mensaje de error con la información
    if (duplicates.length > 0) {
      return res.status(400).json({ message: 'Hay empleados duplicadas, no se puede guardar', duplicates });
    }

    // Si no hay duplicados, proceder a insertar
    const insertPromises = employees.map(employee => {
      return db.query(
        'INSERT INTO personal (ci, paterno, materno, nombres) VALUES (?, ?, ?, ?)',
        [employee.ci, employee.paterno, employee.materno, employee.nombres]
      );
    });

    await Promise.all(insertPromises);
    res.status(201).json({ message: 'Empleados guardadas con éxito' });
  } catch (error) {
    console.error('Error al registrar ingresos:', error);
    res.status(500).json({ message: 'Error al registrar ingresos' });
  }
};

module.exports = {addEmployees};