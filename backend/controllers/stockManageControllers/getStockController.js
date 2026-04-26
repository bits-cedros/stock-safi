const db=require ('../../db/db');

const getStock= async(req,res)=>{
    try {
        const [stock]= await db.query(`
            
            SELECT p.id, p.codigo, p.nombre, SUM(s.cantidad) as total_stock
            FROM stock s
            JOIN producto p 
            ON s.id_producto = p.id
            GROUP BY p.id, p.nombre; 

            `);
            // console.log('Resultados de la consulta:',stock);
            res.status(200).json(stock);
    } catch (error) {
        console.error('Error al obtener el stock:', error);
        res.status(500).json({Message:'Error al obtener stock'});
        
    }
};

module.exports={getStock};