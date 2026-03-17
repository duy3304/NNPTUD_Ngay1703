var express = require('express');
var router = express.Router();
let inventoryModel = require('../schemas/inventories');

router.get('/', async function (req, res, next) {
  let result = await inventoryModel.find().populate({
    path: 'product'
  });
  res.send(result);
});

router.get('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await inventoryModel.findById(id).populate({
      path: 'product'
    });
    if (result) {
      res.send(result);
    } else {
      res.status(404).send({ message: "ID NOT FOUND" });
    }
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

router.post('/add_stock', async function (req, res, next) {
  try {
    let product = req.body.product;
    let quantity = Number(req.body.quantity);
    if (!product || !Number.isFinite(quantity) || quantity <= 0) {
      return res.status(400).send({ message: "product va quantity (>0) la bat buoc" });
    }
    let inventory = await inventoryModel.findOne({ product: product });
    if (!inventory) {
      return res.status(404).send({ message: "INVENTORY NOT FOUND" });
    }
    inventory.stock += quantity;
    await inventory.save();
    res.send(inventory);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

router.post('/remove_stock', async function (req, res, next) {
  try {
    let product = req.body.product;
    let quantity = Number(req.body.quantity);
    if (!product || !Number.isFinite(quantity) || quantity <= 0) {
      return res.status(400).send({ message: "product va quantity (>0) la bat buoc" });
    }
    let inventory = await inventoryModel.findOne({ product: product });
    if (!inventory) {
      return res.status(404).send({ message: "INVENTORY NOT FOUND" });
    }
    if (inventory.stock < quantity) {
      return res.status(400).send({ message: "stock khong du" });
    }
    inventory.stock -= quantity;
    await inventory.save();
    res.send(inventory);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

router.post('/reservation', async function (req, res, next) {
  try {
    let product = req.body.product;
    let quantity = Number(req.body.quantity);
    if (!product || !Number.isFinite(quantity) || quantity <= 0) {
      return res.status(400).send({ message: "product va quantity (>0) la bat buoc" });
    }
    let inventory = await inventoryModel.findOne({ product: product });
    if (!inventory) {
      return res.status(404).send({ message: "INVENTORY NOT FOUND" });
    }
    if (inventory.stock < quantity) {
      return res.status(400).send({ message: "stock khong du" });
    }
    inventory.stock -= quantity;
    inventory.reserved += quantity;
    await inventory.save();
    res.send(inventory);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

router.post('/sold', async function (req, res, next) {
  try {
    let product = req.body.product;
    let quantity = Number(req.body.quantity);
    if (!product || !Number.isFinite(quantity) || quantity <= 0) {
      return res.status(400).send({ message: "product va quantity (>0) la bat buoc" });
    }
    let inventory = await inventoryModel.findOne({ product: product });
    if (!inventory) {
      return res.status(404).send({ message: "INVENTORY NOT FOUND" });
    }
    if (inventory.reserved < quantity) {
      return res.status(400).send({ message: "reserved khong du" });
    }
    inventory.reserved -= quantity;
    inventory.soldCount += quantity;
    await inventory.save();
    res.send(inventory);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

module.exports = router;
