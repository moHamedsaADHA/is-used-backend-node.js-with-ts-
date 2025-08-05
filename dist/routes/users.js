"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const UserController_1 = require("../controllers/UserController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// User management routes
router.post('/', UserController_1.UserController.createUser);
router.get('/', UserController_1.UserController.getAllUsers);
router.get('/:id', UserController_1.UserController.getUserById);
router.put('/:id', auth_1.authenticate, UserController_1.UserController.updateUser);
router.delete('/:id', auth_1.authenticate, UserController_1.UserController.deleteUser);
// User-specific item routes
router.get('/:id/sold-items', UserController_1.UserController.getUserSoldItems);
router.get('/:id/bought-items', UserController_1.UserController.getUserBoughtItems);
exports.default = router;
//# sourceMappingURL=users.js.map