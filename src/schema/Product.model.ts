import mongoose, { Schema } from "mongoose";
import { ProductCollection, ProductStatus } from "../libs/enums/product.enum";

const ProductSchema = new Schema(
  {
    productStatus: {
      type: String,
      enum: ProductStatus,
      default: ProductStatus.ACTIVE,
    },

    productCollection: {
      type: String,
      enum: ProductCollection,
      required: true,
    },

    productName: {
      type: String,
      required: true,
    },

    productPrice: {
      type: Number,
      required: true,
    },

    productLeftCount: {
      type: Number,
      required: true,
    },

    productMaterial: {
      type: String,
      required: true,
    },

    productCarat: {
      type: Number,
      required: true,
    },

    productDesc: {
      type: String,
    },

    productFeatured: {
    type: Boolean,
    default: false,
    },

    productImages: {
      type: [String],
      default: [],
    },

    productViews: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Product", ProductSchema);
