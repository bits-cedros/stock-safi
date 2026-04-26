const db= require('../../db/db');

const getCategories= async (req,res)=>{
    try{
        const [categories]=await db.query(`
            SELECT c.id, c.nombre, c.descripcion
            FROM categoria c
            WHERE
            c.is_deleted = FALSE;
        `);
        res.status(200).json(categories);
    }catch(error){
        res.status(500).json({message:'Error al obtener las categorias',error:error.message});
    }
};

module.exports={getCategories};