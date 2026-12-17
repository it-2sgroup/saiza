"use client";

import { useActionState } from "react";
import { unlockDisplay, type UnlockState } from "./actions";

const initial: UnlockState = { error: null };

// Plain markup and inline styles: this page runs on old TV browsers and
// loads no stylesheet (see layout.tsx). The form still posts without
// JavaScript because it is a Server Action form.
export function UnlockForm() {
  const [state, action, pending] = useActionState(unlockDisplay, initial);
  return (
    <form action={action} style={{ maxWidth: 360, margin: "15vh auto", fontFamily: "sans-serif", textAlign: "center" }}>
      <h1 style={{ fontSize: 22, marginBottom: 16 }}>Màn hình đơn hàng</h1>
      <label htmlFor="code" style={{ display: "block", marginBottom: 8 }}>
        Nhập mã hiển thị (chỉ cần nhập một lần trên mỗi TV)
      </label>
      <input
        id="code"
        name="code"
        type="password"
        autoComplete="off"
        required
        style={{ width: "100%", fontSize: 20, padding: 10, boxSizing: "border-box" }}
      />
      {state.error ? (
        <p role="alert" style={{ color: "#b00020", marginTop: 8 }}>
          {state.error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} style={{ marginTop: 16, fontSize: 18, padding: "10px 24px" }}>
        {pending ? "Đang kiểm tra..." : "Mở màn hình"}
      </button>
    </form>
  );
}
