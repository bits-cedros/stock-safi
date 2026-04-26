const db = require ('../../db/db')

const getEmployees= async (req,res)=>{
    try {
        const [employees]= await db.query(`
            SELECT p.id, p.ci, p.paterno, p.materno, p.nombres
            FROM personal p
            WHERE
            p.is_deleted = FALSE;
        `);
        res.status(200).json(employees);
    } catch (error) {
        console.error('Error a listar el personal',error);
        res.status(500).json({message:'Error al obtener el personal'});
    }
};
module.exports={getEmployees}
