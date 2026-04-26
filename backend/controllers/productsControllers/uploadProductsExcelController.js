const db = require("../../db/db");

const uploadProductsExcel = async (req, res) => {
     console.log("BODY:", req.body); // 👈 agrega esto
  const products = req.body; // [{codigo, nombre, descripcion, id_categoria}, ...]

  try {
    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ message: "Archivo vacío o inválido" });
    }

    const duplicates = [];
    const validProducts = [];

    for (const product of products) {
      // Validar formato
      if (
        !product.codigo ||
        !product.nombre ||
        !product.id_categoria ||
        product.codigo.length > 3 ||
        product.nombre.length > 50
      ) {
        duplicates.push({
          codigo: product.codigo,
          nombre: product.nombre,
          error: "Formato inválido",
        });
        continue;
      }

      // Verificar si existe en BD
      const [existing] = await db.query(
        "SELECT * FROM producto WHERE codigo = ? OR nombre = ?",
        [product.codigo, product.nombre]
      );

      if (existing.length > 0) {
        duplicates.push({
          codigo: product.codigo,
          nombre: product.nombre,
          error: "Duplicado en BD",
        });
      } else {
        validProducts.push(product);
      }
    }

    // Si no hay productos válidos
    if (validProducts.length === 0) {
      return res.status(400).json({
        message: "No se insertó ningún producto",
        duplicates,
      });
    }

    // Insertar productos válidos
    const insertPromises = validProducts.map((p) =>
      db.query(
        "INSERT INTO producto (codigo, nombre, descripcion, id_categoria) VALUES (?, ?, ?, ?)",
        [p.codigo, p.nombre, p.descripcion || null, p.id_categoria]
      )
    );

    await Promise.all(insertPromises);

    res.status(201).json({
      message: "Carga masiva finalizada",
      insertados: validProducts.length,
      duplicados: duplicates.length,
      detallesDuplicados: duplicates,
    });
  } catch (error) {
    console.error("❌ Error al cargar productos:", error);
    res.status(500).json({ message: "Error interno al cargar productos" });
  }
};

module.exports = { uploadProductsExcel };
