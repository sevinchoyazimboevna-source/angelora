import { Request, Response } from "express";
import Errors, { HttpCode, Message } from "../libs/errors";
import { T } from "../libs/types/common";
import ProductService from "../models/product.service";
import { ProductInquery } from "../libs/types/product";
import { ProductCollection } from "../libs/enums/product.enum";

const productService = new ProductService();
const productController: T = {};

productController.getProducts = async (req: Request, res: Response) => {
  try {
    const { order = "createdAt", page = "1", limit = "20", productCollection, search } = req.query;
    const inquery: ProductInquery = {
      order: String(order),
      page: Number(page) || 1,
      limit: Number(limit) || 20,
    };
    if (productCollection && productCollection !== "ALL") inquery.productCollection = productCollection as ProductCollection;
    if (search) inquery.search = String(search);
    const result = await productService.getProducts(inquery);
    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error getProducts:", err);
    if (err instanceof Errors) return res.status(err.code).json(err);
    return res.status(Errors.standart.code).json(Errors.standart);
  }
};

productController.getAllProduct = async (req: Request, res: Response) => {
  try {
    const data = await productService.getAllProduct();
    res.render("products", { products: data });
  } catch (err) {
    console.log("Error getAllProduct:", err);
    if (err instanceof Errors) return res.status(err.code).json(err);
    return res.status(Errors.standart.code).json(Errors.standart);
  }
};

productController.getProduct = async (req: any, res: Response) => {
  try {
    const id = req.params.id;
    const memberId = req.member?._id ?? null;
    const result = await productService.getProduct(memberId, id);
    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error getProduct:", err);
    if (err instanceof Errors) return res.status(err.code).json(err);
    return res.status(Errors.standart.code).json(Errors.standart);
  }
};

productController.createNewProduct = async (req: any, res: Response) => {
  try {
    if (!req.files) throw new Errors(HttpCode.INTERNAL_SERVER_ERROR, Message.CREATED_FAILED);
    const data = req.body;
    data.productImages = req.files.map((file: any) => file.path);
    await productService.createNewProduct(data);
    res.send(`<script>alert("Successfully created"); window.location.replace('/admin/product/all');</script>`);
  } catch (err) {
    console.log("Error createNewProduct:", err);
    const message = err instanceof Errors ? err.message : Message.SOMETHING_WENT_WRONG;
    res.send(`<script>alert("${message}"); window.location.replace('/admin/product/all');</script>`);
  }
};

productController.updateChoosenProduct = async (req: Request, res: Response) => {
  try {
    const result = await productService.updateChoosenProduct(req.params.id, req.body);
    res.status(HttpCode.OK).json({ data: result });
  } catch (err) {
    console.log("Error updateChoosenProduct:", err);
    if (err instanceof Errors) return res.status(err.code).json(err);
    return res.status(Errors.standart.code).json(Errors.standart);
  }
};

export default productController;