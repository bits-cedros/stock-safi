const db= require('../../db/db');

const getProducts= async(req,res)=>{
    try {
        const[products]=await db.query(
        `SELECT 
            p.id, 
            p.codigo, 
            p.nombre, 
            p.descripcion, 
            p.id_categoria, 
            c.nombre AS categoria_nombre
        FROM 
            producto p
        JOIN 
            categoria c 
        ON 
            p.id_categoria = c.id 
        WHERE
         p.is_deleted = FALSE;
        `);
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({Message:'Error al obtener los productos', error:error.Message});
    }
}
module.exports={getProducts};