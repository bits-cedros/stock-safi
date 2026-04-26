
const db = require('../../db/db');

const updateEmployee = async (req, res) => {
  console.log('Solicitud recibida:', req.body);
  const employees=req.body.updatedEmployees;

  try {
    // Verificar si se recibieron productos para actualizar
    if (!employees || !Array.isArray(employees) || employees.length === 0) {
      return res.status(400).json({ message: 'No se han proporcionado empleados para actualizar' });
    }

    const duplicates = [];

    // Verificar duplicados
    for (const employee of employees) {
      const [existing] = await db.query(
        'SELECT * FROM personal WHERE (ci = ?) AND id != ?',
        [employee.ci, employee.id]
      );

      if (existing.length > 0) {
        const duplicateInfo = {};
        if (existing.some(item => item.ci === employee.ci)) {
          duplicateInfo.ci = employee.ci;
        }

        if (Object.keys(duplicateInfo).length > 0) {
          duplicates.push({ id: employee.ci, ...duplicateInfo });
        }
      }
    }

    // Si hay sucursal duplicados, responder con error
    if (duplicates.length > 0) {
      return res.status(400).json({ message: 'Hay sucursales duplicadas, no se puede actualizar', duplicates });
    }

    // Debug: Ver los sucursal que se van a actualizar
    console.log('empleados  a actualizar:', employees);

    // Realiza la actualización de cada sucursal
    const updatePromises = employees.map(async (employee) => {
      // Verificar que todos los campos estén presentes
      const {id, ci, paterno, materno, nombres } = employee;
      // if (!ci || !paterno || !materno || !nombres ) {
      //   return { error: 'Faltan campos obligatorios en los datos de empleado', id };
      // }
      if (!ci || !nombres || (!paterno && !materno)) // Al menos uno de los dos debe estar presente
      {
        return { error: 'Faltan campos obligatorios en los datos de empleado', id };
      }

      // Verificar si la sucursal existe en la base de datos
      const [existingEmployee] = await db.query('SELECT * FROM personal WHERE id = ?', [id]);
      if (!existingEmployee) {
        return { error: `Empleado con ID ${id} no encontrado`, id };
      }

      // Actualización del sucursal
      try {
        const result = await db.query(
          'UPDATE personal SET ci = ?, paterno = ?, materno = ?, nombres = ? WHERE id = ?',
          [ci, paterno, materno, nombres, id]
        );
        
        // Si no se actualizó ninguna fila, devolver error
        if (result.affectedRows === 0) {
          return { error: `No se pudo actualizar el empleado con ID ${id}`, id };
        }
      } catch (error) {
        return { error: `Error al actualizar el empleado con ID ${id}: ${error.message}`, id };
      }
    });

    // Ejecutar todas las actualizaciones de sucursales
    const results = await Promise.all(updatePromises);

    // Filtrar los sucursales que tuvieron errores
    const errors = results.filter(result => result && result.error);

    if (errors.length > 0) {
      // Si hubo errores, devolver un mensaje con detalles
      return res.status(400).json({ message: 'Errores en la actualización de sucursales', errors });
    }

    // Si todo salió bien, responder con éxito
    res.status(200).json({ message: 'sucursales actualizadas con éxito' });

  } catch (error) {
    console.error('Error al actualizar sucursales:', error);
    res.status(500).json({ message: 'Error interno del servidor al intentar actualizar las sucursales' });
  }
};

module.exports = { updateEmployee };
