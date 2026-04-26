const db=require('../../db/db');


const getBranches= async (req, res)=>{
    try {
        const [branches]= await db.query(
            `SELECT s.id, s.nombre_ciudad, s.nombre_sucursal
             FROM sucursal s
             WHERE
             s.is_deleted = FALSE`
        );
        res.json(branches);
    } catch (error) {
        res.status(500).json({Message:'Error al obtener las sucursales',error:error.Message});
        
    }
}
module.exports={getBranches};