const db= require('../../db/db');

const listSuppliers= async (req,res)=>{
    try{
        const [rows]=await db.query(`
            SELECT  
                p.nit,
                p.nombre,
                p.contacto,
                p.telefono,
                p.celular,
                p.direccion,
                p.e_mail
            FROM proveedor p
        `);
        console.log('Resultado de la consulta:', rows);
        res.status(200).json(rows);
    }catch(error){
        console.error('Error al listar los proveedores', error);
        res.status(500).json({message:'Error al obtener los proveedores'});


    }


};

module.exports={listSuppliers};