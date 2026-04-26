import mongoose, { Document } from "mongoose";
import bcrypt from "bcryptjs";
import type { IProduct } from "./Product";

export interface ICartItem {
  productId: mongoose.Types.ObjectId | IProduct;
  quantity: number;
}

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  password: string;
  cartItems: ICartItem[];
  role: "customer" | "admin";
  comparePassword(candidatePassword: string): Promise<boolean>;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"] },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
    },
    cartItems: [
      {
        quantity: { type: Number, default: 1 },
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },
      },
    ],
    role: { type: String, enum: ["customer", "admin"], default: "customer" },
  },
  { timestamps: true },
);

// Add pre-save hook BEFORE creating the model
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});
userSchema.post("save", function (doc) {
  console.log(`User created: ${doc.email}`);
});

userSchema.methods.comparePassword = async function (
  candidatePassword: string,
) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Add product to cart
/* userSchema.methods.addToCart = async function (
  productId: string,
  quantity: number,
) {
  const existingItem = this.cartItems.find(
    (item) => item.productId.toString() === productId,
  );
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    this.cartItems.push({
      productId: new mongoose.Types.ObjectId(productId),
      quantity,
    });
  }
  return await this.save();
};
// Remove product from cart
userSchema.methods.removeFromCart = async function (productId: string) {
  this.cartItems = this.cartItems.filter(
    (item) => item.productId.toString() !== productId,
  );
  return await this.save();
}; */
// Create model AFTER adding all hooks
// ============= VIRTUALS (Computed properties) =============
// Cart item count
userSchema.virtual("cartItemCount").get(function () {
  return this.cartItems.reduce((total, item) => total + item.quantity, 0);
});
// Full user info (excluding password)
userSchema.virtual("publicProfile").get(function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
  };
});
const User = mongoose.model<IUser>("User", userSchema);

export default User;
