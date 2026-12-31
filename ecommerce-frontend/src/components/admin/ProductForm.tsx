import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Product } from "../../types/models";
import { api, errorMessage } from "../../utils/api";

type ProductFormProps = {
  // Leave out to create a new product.
  product?: Product;
  onSaved: (product: Product) => void;
};

const ProductForm = ({ product, onSaved }: ProductFormProps) => {
  const [preview, setPreview] = useState<string>("");
  const [sending, setSending] = useState(false);

  // Frees the memory held by a preview once it is replaced or closed.
  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);

  const changeImageHandler = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setPreview(file ? URL.createObjectURL(file) : "");
  };

  const submitHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const body = new FormData(e.currentTarget);
    // An untouched file input still sends an empty file.
    const photo = body.get("photo");
    if (photo instanceof File && photo.size === 0) body.delete("photo");

    setSending(true);
    try {
      const res = await api<{ product: Product }>(
        product ? `/products/${product._id}` : "/products",
        { method: product ? "PUT" : "POST", body }
      );
      toast.success(product ? "Product updated" : "Product created");
      onSaved(res.product);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submitHandler}>
      <h2>{product ? "Manage" : "New Product"}</h2>
      <div>
        <label htmlFor="name">Name</label>
        <input
          id="name"
          name="name"
          type="text"
          placeholder="Name"
          maxLength={120}
          required
          defaultValue={product?.name}
        />
      </div>
      <div>
        <label htmlFor="description">Description</label>
        <input
          id="description"
          name="description"
          type="text"
          placeholder="Description"
          maxLength={2000}
          defaultValue={product?.description}
        />
      </div>
      <div>
        <label htmlFor="price">Price</label>
        <input
          id="price"
          name="price"
          type="number"
          placeholder="Price"
          min={1}
          step="any"
          required
          defaultValue={product?.price}
        />
      </div>
      <div>
        <label htmlFor="stock">Stock</label>
        <input
          id="stock"
          name="stock"
          type="number"
          placeholder="Stock"
          min={0}
          required
          defaultValue={product?.stock}
        />
      </div>
      <div>
        <label htmlFor="category">Category</label>
        <input
          id="category"
          name="category"
          type="text"
          placeholder="eg. laptop, camera etc"
          maxLength={40}
          required
          defaultValue={product?.category}
        />
      </div>
      <div>
        <label htmlFor="photo">Photo</label>
        <input
          id="photo"
          name="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required={!product}
          onChange={changeImageHandler}
        />
      </div>

      {preview && <img src={preview} alt="New" />}
      <button type="submit" disabled={sending}>
        {product ? "Update" : "Create"}
      </button>
    </form>
  );
};

export default ProductForm;
