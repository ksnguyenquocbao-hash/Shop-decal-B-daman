import React, { useEffect, useState, useRef } from "react";

// Simple single-file product shop with password-protected edit mode.
// - Uses localStorage to persist products and admin password.
// - Public view: anyone can see product names + images.
// - Edit mode: requires password. In edit mode you can add, edit, replace image, delete products, and change the admin password.
// - Images are stored as base64 data URLs in localStorage (suitable for small demos).

export default function SimpleShop() {
  const DEFAULT_PASS = "1234";
  const [products, setProducts] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [loginAttempt, setLoginAttempt] = useState("");
  const [message, setMessage] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);
  const [formName, setFormName] = useState("");
  const [formFile, setFormFile] = useState(null);
  const [adminPass, setAdminPass] = useState("");
  const fileInputRef = useRef(null);

  // Load from localStorage on mount
  useEffect(() => {
    const raw = localStorage.getItem("simple_shop_products");
    if (raw) {
      try {
        setProducts(JSON.parse(raw));
      } catch (e) {
        console.error(e);
      }
    } else {
      // seed with a sample product
      const sample = [
        {
          id: Date.now(),
          name: "Sản phẩm mẫu",
          image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><rect width='100%' height='100%' fill='%23f3f4f6'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%236b7280' font-size='20'>Ảnh mẫu</text></svg>",
        },
      ];
      setProducts(sample);
      localStorage.setItem("simple_shop_products", JSON.stringify(sample));
    }
    const savedPass = localStorage.getItem("simple_shop_pass") || DEFAULT_PASS;
    setAdminPass(savedPass);
  }, []);

  // Persist products
  useEffect(() => {
    localStorage.setItem("simple_shop_products", JSON.stringify(products));
  }, [products]);

  // Persist adminPass
  useEffect(() => {
    if (adminPass) localStorage.setItem("simple_shop_pass", adminPass);
  }, [adminPass]);

  function openAdmin() {
    setShowLogin(true);
    setLoginAttempt("");
    setMessage("");
  }

  function handleLogin(e) {
    e.preventDefault();
    const saved = localStorage.getItem("simple_shop_pass") || DEFAULT_PASS;
    if (loginAttempt === saved) {
      setIsAdmin(true);
      setShowLogin(false);
      setMessage("Đã bật chế độ chỉnh sửa (admin).");
    } else {
      setMessage("Mật mã sai — thử lại.");
    }
  }

  function logout() {
    setIsAdmin(false);
    setMessage("Đã thoát chế độ chỉnh sửa.");
  }

  function handleFileChange(e) {
    const f = e.target.files?.[0] || null;
    setFormFile(f);
  }

  function readFileAsDataURL(file) {
    return new Promise((res, rej) => {
      if (!file) return res(null);
      const reader = new FileReader();
      reader.onload = () => res(reader.result);
      reader.onerror = rej;
      reader.readAsDataURL(file);
    });
  }

  async function addOrSaveProduct(e) {
    e.preventDefault();
    if (!formName.trim()) {
      setMessage("Tên sản phẩm không được để trống.");
      return;
    }
    let imageData = null;
    if (formFile) imageData = await readFileAsDataURL(formFile);

    if (editingProduct) {
      // update
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingProduct.id
            ? { ...p, name: formName, image: imageData || p.image }
            : p
        )
      );
      setMessage("Đã cập nhật sản phẩm.");
    } else {
      const newP = {
        id: Date.now(),
        name: formName,
        image:
          imageData ||
          "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><rect width='100%' height='100%' fill='%23eef2ff'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%237c3aed' font-size='18'>Không có ảnh</text></svg>",
      };
      setProducts((p) => [newP, ...p]);
      setMessage("Đã thêm sản phẩm mới.");
    }
    // reset
    setEditingProduct(null);
    setFormName("");
    setFormFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function editProduct(p) {
    setEditingProduct(p);
    setFormName(p.name);
    setFormFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function deleteProduct(id) {
    if (!confirm("Bạn có chắc muốn xóa sản phẩm này?")) return;
    setProducts((prev) => prev.filter((x) => x.id !== id));
    setMessage("Sản phẩm đã bị xóa.");
  }

  function cancelEdit() {
    setEditingProduct(null);
    setFormName("");
    setFormFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function changePassword(e) {
    e.preventDefault();
    const newp = e.target.elements.newpass.value.trim();
    const confirmPass = e.target.elements.confpass.value.trim();
    if (newp.length < 3) {
      setMessage("Mật mã mới phải có ít nhất 3 ký tự.");
      return;
    }
    if (newp !== confirmPass) {
      setMessage("Mật mã xác nhận không khớp.");
      return;
    }
    setAdminPass(newp);
    setMessage("Đã đổi mật mã admin.");
    e.target.reset();
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Cửa hàng đơn giản</h1>
          <div className="flex items-center gap-3">
            {isAdmin ? (
              <>
                <span className="text-sm text-green-700">Admin</span>
                <button className="px-3 py-1 rounded shadow bg-white border" onClick={logout}>
                  Thoát
                </button>
              </>
            ) : (
              <>
                <button className="px-3 py-1 rounded shadow bg-white border" onClick={openAdmin}>
                  Chỉnh sửa (yêu cầu mật mã)
                </button>
              </>
            )}
          </div>
        </header>

        {message && (
          <div className="mb-4 text-sm text-gray-700 bg-white p-2 rounded shadow">{message}</div>
        )}

        {/* Login modal (simple) */}
        {showLogin && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <form onSubmit={handleLogin} className="bg-white p-6 rounded shadow w-full max-w-sm">
              <h2 className="font-semibold mb-2">Nhập mật mã admin</h2>
              <input
                autoFocus
                value={loginAttempt}
                onChange={(e) => setLoginAttempt(e.target.value)}
                className="w-full p-2 border rounded mb-3"
                placeholder="Mật mã..."
                type="password"
              />
              <div className="flex justify-end gap-2">
                <button type="button" className="px-3 py-1 rounded border" onClick={() => setShowLogin(false)}>
                  Hủy
                </button>
                <button type="submit" className="px-3 py-1 rounded bg-indigo-600 text-white">
                  Đăng nhập
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Admin panel */}
        {isAdmin && (
          <section className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <form onSubmit={addOrSaveProduct} className="p-4 bg-white rounded shadow col-span-2">
              <h3 className="font-semibold mb-2">{editingProduct ? "Sửa sản phẩm" : "Thêm sản phẩm mới"}</h3>
              <input
                placeholder="Tên sản phẩm"
                className="w-full p-2 border rounded mb-2"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
              />
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="mb-2" />
              <div className="flex gap-2">
                <button type="submit" className="px-4 py-2 rounded bg-indigo-600 text-white">
                  {editingProduct ? "Lưu" : "Thêm"}
                </button>
                {editingProduct && (
                  <button type="button" onClick={cancelEdit} className="px-4 py-2 rounded border">
                    Hủy
                  </button>
                )}
              </div>
            </form>

            <div className="p-4 bg-white rounded shadow">
              <h3 className="font-semibold mb-2">Đổi mật mã admin</h3>
              <form onSubmit={changePassword}>
                <input name="newpass" placeholder="Mật mã mới" className="w-full p-2 border rounded mb-2" type="password" />
                <input name="confpass" placeholder="Xác nhận mật mã" className="w-full p-2 border rounded mb-2" type="password" />
                <button className="px-3 py-2 rounded bg-emerald-600 text-white">Đổi mật mã</button>
                <p className="mt-2 text-xs text-gray-500">Mật mã mặc định (nếu chưa đổi): <strong>{DEFAULT_PASS}</strong></p>
              </form>
            </div>
          </section>
        )}

        {/* Product grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {products.map((p) => (
            <article key={p.id} className="bg-white rounded shadow overflow-hidden">
              <div className="h-48 flex items-center justify-center overflow-hidden bg-gray-100">
                {/* image */}
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} alt={p.name} className="object-contain h-full w-full" />
                ) : (
                  <div className="text-gray-400">Không có ảnh</div>
                )}
              </div>
              <div className="p-3">
                <h4 className="font-medium">{p.name}</h4>

                {isAdmin ? (
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => editProduct(p)}
                      className="px-3 py-1 rounded border text-sm"
                    >
                      Sửa
                    </button>
                    <label className="px-3 py-1 rounded border text-sm cursor-pointer">
                      Thay ảnh
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const data = await readFileAsDataURL(f);
                          setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, image: data } : x)));
                          setMessage("Đã thay ảnh cho sản phẩm.");
                        }}
                      />
                    </label>
                    <button onClick={() => deleteProduct(p.id)} className="px-3 py-1 rounded border text-sm text-red-600">
                      Xóa
                    </button>
                  </div>
                ) : (
                  <div className="mt-3">
                    <span className="text-sm text-gray-500">Xem chi tiết hoặc mua (chức năng demo)</span>
                  </div>
                )}
              </div>
            </article>
          ))}
        </section>

        <footer className="mt-8 text-center text-xs text-gray-500">Giao diện demo: dữ liệu lưu trên trình duyệt (localStorage).</footer>
      </div>
    </div>
  );
}
