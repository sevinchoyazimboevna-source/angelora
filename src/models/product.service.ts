import { ObjectId } from "mongoose";
import { shapeIntoMongooseObjectId } from "../libs/config";
import Errors, { HttpCode, Message } from "../libs/errors";
import { Product, ProductInput, ProductInquery, ProductUpdateInput } from "../libs/types/product";
import ProductModel from "../schema/Product.model";
import { T } from "../libs/types/common";
import { ProductStatus } from "../libs/enums/product.enum";
import { ViewInput } from "../libs/types/view.group";
import { ViewGroup } from "../libs/enums/view.group";
import ViewService from "./VIew.service";

class ProductService {
  private readonly productModel = ProductModel;
  public viewService = new ViewService();

  public async getProducts(inquery: ProductInquery): Promise<Product[]> {
    const match: T = { productStatus: ProductStatus.PROCESS };
    if (inquery.productCollection && inquery.productCollection !== "ALL") match.productCollection = inquery.productCollection;
    if (inquery.search) match.productName = { $regex: new RegExp(inquery.search, "i") };
    const sort: T = inquery.order === "productPrice" ? { productPrice: 1 } : { [inquery.order || "createdAt"]: -1 };
    const result = await this.productModel.aggregate([{ $match: match }, { $sort: sort }, { $skip: (inquery.page - 1) * inquery.limit }, { $limit: inquery.limit }]).exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    return result as Product[];
  }

  public async getProduct(memberId: ObjectId, id: string): Promise<Product> {
    const productId = shapeIntoMongooseObjectId(id);
    let result = await this.productModel.findOne({ _id: productId, productStatus: ProductStatus.ACTIVE }).exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    if (memberId) {
      const input: ViewInput = { memberId, viewRefId: productId, viewGroup: ViewGroup.PRODUCT };
      const existView = await this.viewService.checkViewExitence(input);
      if (!existView) {
        await this.viewService.insertMemberView(input);
        result = await this.productModel.findByIdAndUpdate(productId, { $inc: { productViews: 1 } }, { new: true }).exec();
      }
    }
    return result as unknown as Product;
  }

  public async getAllProduct(): Promise<Product[]> {
    const result = await this.productModel.find().exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    return result as unknown as Product[];
  }

  public async createNewProduct(input: ProductInput): Promise<Product> {
    try {
      const result = await this.productModel.create(input);
      return result as unknown as Product;
    } catch (err) {
      console.error("Error, model:createNewProduct", err);
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATED_FAILED);
    }
  }

  public async updateChoosenProduct(id: string, input: ProductUpdateInput): Promise<Product> {
    const productId = shapeIntoMongooseObjectId(id);
    const result = await this.productModel.findByIdAndUpdate(productId, input, { new: true }).exec();
    if (!result) throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);
    return result as unknown as Product;
  }
}

export default ProductService;
