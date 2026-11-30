
const prisma = require('../config/prisma');

// Отримати всі столики
const getAllTables = async (req, res, next) => {
  try {
    const tables = await prisma.restaurantTable.findMany({
      orderBy: { number: 'asc' }
    });

    res.status(200).json(tables);
  } catch (error) {
    next(error);
  }
};

// Отримати столик за ID
const getTableById = async (req, res, next) => {
  try {
    const table = await prisma.restaurantTable.findUnique({
      where: { id: req.params.id }
    });

    if (!table) {
      return res.status(404).json({
        message: 'Table not found'
      });
    }

    res.status(200).json(table);
  } catch (error) {
    next(error);
  }
};

// Створити столик

const createTable = async (req, res, next) => {
  try {
    const { restaurantId, number, capacity, isActive } = req.body;

    const restaurant = await prisma.restaurant.findFirst({
      where: {
        id: restaurantId,
        ownerId: req.user.id
      }
    });

    if (!restaurant) {
      return res.status(404).json({
        message: 'Restaurant not found or access denied'
      });
    }

    const table = await prisma.restaurantTable.create({
      data: {
        restaurantId,
        number,
        capacity,
        isActive: isActive ?? true
      }
    });

    res.status(201).json(table);
  } catch (error) {
    next(error);
  }
};


// Оновити столик
const updateTable = async (req, res, next) => {
  try {
    const table = await prisma.restaurantTable.findFirst({
      where: {
        id: req.params.id,
        restaurant: {
          ownerId: req.user.id
        }
      }
    });

    if (!table) {
      return res.status(404).json({
        message: 'Table not found or access denied'
      });
    }

    const updatedTable = await prisma.restaurantTable.update({
      where: { id: req.params.id },
      data: req.body
    });

    res.status(200).json(updatedTable);
  } catch (error) {
    next(error);
  }
};

// Видалити столик
const deleteTable = async (req, res, next) => {
  try {
    const table = await prisma.restaurantTable.findFirst({
      where: {
        id: req.params.id,
        restaurant: {
          ownerId: req.user.id
        }
      }
    });

    if (!table) {
      return res.status(404).json({
        message: 'Table not found or access denied'
      });
    }

    await prisma.restaurantTable.delete({
      where: { id: req.params.id }
    });

    res.status(200).json({
      message: 'Table deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Reorder restaurant tables
const reorderTables = async (req, res, next) => {
  try {
    const { restaurantId, tableIds } = req.body;

    if (
      !restaurantId ||
      !Array.isArray(tableIds) ||
      tableIds.length === 0 ||
      !tableIds.every((id) => typeof id === 'string') ||
      new Set(tableIds).size !== tableIds.length
    ) {
      return res.status(400).json({
        message: 'Invalid restaurantId or tableIds'
      });
    }

    const restaurant = await prisma.restaurant.findFirst({
      where: {
        id: restaurantId,
        ownerId: req.user.id
      }
    });

    if (!restaurant) {
      return res.status(404).json({
        message: 'Restaurant not found or access denied'
      });
    }

    const tables = await prisma.restaurantTable.findMany({
      where: { restaurantId },
      select: { id: true }
    });

    if (
      tables.length !== tableIds.length ||
      !tables.every((table) => tableIds.includes(table.id))
    ) {
      return res.status(400).json({
        message: 'The list must contain all restaurant tables'
      });
    }

    await prisma.$transaction(
      tableIds.map((id, index) =>
        prisma.restaurantTable.update({
          where: { id },
          data: { sortOrder: index }
        })
      )
    );

    return res.status(200).json({
      message: 'Tables reordered successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllTables,
  getTableById,
  createTable,
  updateTable,
  deleteTable,
  reorderTables
};
