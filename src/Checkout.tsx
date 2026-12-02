import { useState } from "react";
import QRCode from "qrcode-terminal/vendor/QRCode/index.js";
import { Icon, Zebra } from "./illustrations";
import { kes, products, type CartLine, type Order } from "./catalog";

type Props = {
  lines: CartLine[];
  receipt: Order | null;
  remove: (id: string) => void;
  completeOrder: (method: string) => void;
  browse: () => void;
  passport: () => void;
};

const methods = [
  { id: "M-Pesa", label: "M-PESA", description: "Pay with your phone" },
  { id: "Card", label: "CARD", description: "Visa or Mastercard" },
];

const subtotal = (lines: CartLine[]) =>
  lines.reduce((sum, line) => sum + line.quantity * line.price, 0);

function TicketCode({ code }: { code: string }) {
  // The QR code contains the reference only, so it works offline and carries no personal data.
  const matrix = new QRCode(-1, 1);
  matrix.addData(code);
  matrix.make();
  const size = matrix.getModuleCount();
  const darkModules = matrix.modules
    .flatMap((row, y) => row.map((dark, x) => dark ? "M" + x + " " + y + "h1v1h-1z" : ""))
    .join("");

  return <svg className="qr" role="img" aria-label={"QR code for " + code}
    viewBox={[-4, -4, size + 8, size + 8].join(" ")} shapeRendering="crispEdges">
    <rect x="-4" y="-4" width={size + 8} height={size + 8} fill="white" />
    <path d={darkModules} fill="black" />
  </svg>;
}

function Confirmation({ order, passport }: { order: Order; passport: () => void }) {
  const booking = order.lines.some((line) => line.isBooking);
  return (
    <div className="shell page confirmation">
      <div className="success-icon"><Icon name="check" size={44} /></div>
      <span className="kicker">YOU'RE ALL SET</span>
      <h1>{booking ? "Demo adventure confirmed!" : "Demo order confirmed!"}</h1>
      <p>Your demo {booking ? "ticket" : "receipt"} is ready to print.</p>
      <div className="ticket">
        <div className="ticket-top">
          <div>
            <span>SAFARI SPARKS {booking ? "TICKET" : "RECEIPT"}</span>
            {order.lines.map((line) => <div key={line.id}>
              <h2>{line.quantity} × {line.title}</h2>
              <p>{line.detail}</p>
            </div>)}
          </div>
          <Zebra small />
        </div>
        <div className="ticket-bottom">
          <TicketCode code={order.code} />
          <div>
            <small>{booking ? "BOOKING CODE" : "ORDER CODE"}</small>
            <strong>{order.code}</strong>
            <span>{kes(subtotal(order.lines))} · {order.method} demo</span>
          </div>
        </div>
      </div>
      <button className="primary" onClick={() => window.print()}>
        <Icon name="print" /> Print my {booking ? "ticket" : "receipt"}
      </button>
      <button className="text-link" onClick={passport}>
        Go to My Adventure Passport <Icon name="arrow" />
      </button>
    </div>
  );
}

export default function Checkout({ lines, receipt, remove, completeOrder, browse, passport }: Props) {
  const [unlocked, setUnlocked] = useState(false);
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState(false);
  const [method, setMethod] = useState(methods[0].id);
  const total = subtotal(lines);

  if (receipt) return <Confirmation order={receipt} passport={passport} />;

  return (
    <div className="shell page checkout">
      <button className="back" onClick={browse}><Icon name="back" /> Keep exploring</button>
      <div className="checkout-head"><span className="kicker">YOUR CART</span><h1>Almost adventure time</h1></div>
      {lines.length === 0 ? <p className="empty-note">Your cart is empty. Add a booking or a shop item to get started.</p> : (
        <div className="checkout-grid">
          <div>
            {lines.map((line) => (
              <article className="cart-item" key={line.id}>
                <img src={line.isBooking ? line.image : products.find((product) => product.title === line.id)?.image ?? line.image} alt="" />
                <div>
                  <span className="type-badge static">
                    <Icon name={line.isBooking ? "calendar" : "shop"} /> {line.isBooking ? "Booking" : "Shop item"}
                  </span>
                  <h3>{line.title}</h3>
                  <p>{line.detail} · {line.quantity} {line.isBooking ? "adventurer(s)" : "item(s)"}</p>
                  <button onClick={() => remove(line.id)} aria-label={"Remove " + line.title}>Remove</button>
                </div>
                <strong>{kes(line.price * line.quantity)}</strong>
              </article>
            ))}
            {!unlocked ? (
              <div className="parent-gate">
                <div className="gate-icon"><Icon name="parents" size={34} /></div>
                <div>
                  <span className="kicker">GROWN-UPS ONLY</span>
                  <h2>Ask a grown-up to help</h2>
                  <p>Answer the question to try demo checkout.</p>
                  <form onSubmit={(event) => {
                    event.preventDefault();
                    const correct = answer.trim() === "12";
                    setError(!correct);
                    setUnlocked(correct);
                  }}>
                    <label htmlFor="math">What is 7 + 5?</label>
                    <div className="gate-input">
                      <input id="math" value={answer} onChange={(event) => { setAnswer(event.target.value); setError(false); }}
                        placeholder="Type the answer here" inputMode="numeric" aria-invalid={error}
                        aria-describedby={error ? "gate-error" : undefined} required />
                      <button type="submit">Unlock checkout <Icon name="arrow" /></button>
                    </div>
                    {error && <p id="gate-error" className="gate-error" role="alert">That answer didn’t match. Try again.</p>}
                  </form>
                  <small><Icon name="shield" /> We never ask children for personal information.</small>
                </div>
              </div>
            ) : (
              <div className="payment">
                <div className="unlocked"><Icon name="check" /> Grown-up checkout unlocked</div>
                <h2>How would you like to pay?</h2>
                <div className="payment-options">
                  {methods.map((choice) => (
                    <button key={choice.id} className={method === choice.id ? "chosen" : ""}
                      aria-pressed={method === choice.id} onClick={() => setMethod(choice.id)}>
                      <b>{choice.label}</b><span>{choice.description}</span>
                      {method === choice.id && <Icon name="check" />}
                    </button>
                  ))}
                </div>
                <p>Demo payment. No money will be charged.</p>
                <button className="primary wide" onClick={() => completeOrder(method)}>
                  Simulate payment · {kes(total)} <Icon name="shield" />
                </button>
              </div>
            )}
          </div>
          <aside className="summary">
            <h2>Order summary</h2>
            {lines.map((line) => <p key={line.id}><span>{line.quantity} × {line.title}</span><b>{kes(line.price * line.quantity)}</b></p>)}
            <div><span>Total</span><strong>{kes(total)}</strong></div>
            <small><Icon name="shield" /> Demo checkout</small>
          </aside>
        </div>
      )}
    </div>
  );
}
