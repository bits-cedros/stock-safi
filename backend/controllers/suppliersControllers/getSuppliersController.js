const db=require('../../db/db');

    const getSuppliers=async (req,res)=>{
        try {
            const[supplies]= await db.query(
                `SELECT  p.id, p.nit, p.nombre, p.contacto, p.tel_cel, p.direccion, p.e_mail
                 FROM proveedor p
            `);
            res.status(200).json(supplies); 
        } catch (error) {
            res.status(500).json({Message:'Error al obtener los proveedores', error:error.Message});
        }
    }
    module.exports={getSuppliers};
        