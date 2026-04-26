const db=require('../../db/db');

    const getInvoices=async (req,res)=>{
        try {
            const[invoices]= await db.query(
                `SELECT  i.id, i.id_proveedor, i.num_factura
                 FROM ingreso i
            `);
            res.status(200).json(invoices); 
        } catch (error) {
            res.status(500).json({Message:'Error al obtener los numeros de factura', error:error.Message});
        }
    }
    module.exports={getInvoices};
        