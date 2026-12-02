import { useEffect, useRef, useState } from "react";
import { bookingDates, categories, items, kes, photos, products, type Activity, type CartLine, type Order, type ShopProduct } from "./catalog";
import { useLocalState } from "./useLocalState";
import Checkout from "./Checkout";
import { Icon, Zebra, type IconName } from "./illustrations";

type Page =
  | "home"
  | "activities"
  | "activity"
  | "shop"
  | "product"
  | "cart"
  | "passport"
  | "parents"
  | "wishes";
function App() {
  const [page, setPage] = useState<Page>("home");
  const [activity, setActivity] = useState<Activity>(items[0]);
  const [product, setProduct] = useState<ShopProduct>(products[0]);
  const [draft, setDraft] = useState<BookingDraft | null>(null);
  const [lines, setLines] = useLocalState<CartLine[]>("safari-sparks:cart", []);
  const [wishes, setWishes] = useLocalState<string[]>("safari-sparks:wishes", []);
  const [orders, setOrders] = useLocalState<Order[]>("safari-sparks:orders", []);
  const [receipt, setReceipt] = useState<Order | null>(null);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | undefined>(undefined);
  const [sound, setSound] = useState(false);
  const [filters, setFilters] = useState<string[]>([]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [page]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  function go(next: Page) {
    setPage(next);
    if (next === "cart") setReceipt(null);
    if (next === "activities") setFilters([]);
  }

  function openActivity(item: Activity) {
    setActivity(item);
    setDraft(null);
    go("activity");
  }

  function openProduct(item: ShopProduct) {
    setProduct(item);
    go("product");
  }

  function notify(message: string) {
    window.clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = window.setTimeout(() => setToast(""), 3000);
    if (sound && window.AudioContext) {
      const audio = new AudioContext();
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      tone.frequency.value = 620;
      volume.gain.setValueAtTime(0.06, audio.currentTime);
      volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.15);
      tone.connect(volume).connect(audio.destination);
      tone.start();
      tone.stop(audio.currentTime + 0.15);
      tone.onended = () => { void audio.close(); };
    }
  }

  // Match by product or by a specific activity date and time, so separate sessions stay distinct.
  function addCart(line: CartLine) {
    setLines((current) => current.some(({ id }) => id === line.id)
      ? current.map((item) => item.id === line.id ? { ...item, quantity: Math.min(99, item.quantity + line.quantity) } : item)
      : [...current, line]);
    notify("Added to cart!");
  }

  function addProduct(item: ShopProduct, quantity = 1) {
    addCart({ id: item.title, title: item.title, image: item.image, price: item.price, quantity, detail: item.type, isBooking: false });
  }

  function toggleWish(title: string) {
    const saved = wishes.includes(title);
    setWishes((current) => saved ? current.filter((item) => item !== title) : [...current, title]);
    notify(saved ? "Removed from your wish list." : "Saved to your wish list!");
  }

  function completeOrder(method: string) {
    if (!lines.length) return;
    const order = { code: "SPARK-" + Array.from(crypto.getRandomValues(new Uint8Array(4)), (byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase(), lines, method };
    setOrders((current) => [order, ...current]);
    setLines([]);
    setReceipt(order);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  return (
    <div className="app">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header page={page} go={go} cart={lines.reduce((sum, line) => sum + line.quantity, 0)}
        wishes={wishes.length} sound={sound} setSound={setSound} />
      <main id="main-content">
        {page === "home" && <Home go={go} openActivity={openActivity} chooseCategory={(category) => {
          go("activities");
          setFilters([category]);
        }} />}
        {page === "activities" && <Activities filters={filters} openActivity={openActivity}
          toggleFilter={(filter) => setFilters((current) => current.includes(filter)
            ? current.filter((item) => item !== filter) : [...current, filter])} />}
        {page === "activity" && <ActivityDetail key={activity.title} activity={activity} draft={draft} setDraft={setDraft} go={go} addCart={addCart} />}
        {(page === "shop" || page === "wishes") && <Shop key={page} savedOnly={page === "wishes"}
          wishes={wishes} toggleWish={toggleWish} openProduct={openProduct} addProduct={addProduct} />}
        {page === "product" && <Product product={product} go={go} wishes={wishes} toggleWish={toggleWish} addProduct={addProduct} />}
        {page === "cart" && <Checkout lines={lines} receipt={receipt} completeOrder={completeOrder}
          remove={(id) => setLines((current) => current.filter((item) => item.id !== id))}
          browse={() => go("shop")} passport={() => go("passport")} />}
        {page === "passport" && <Passport go={go} activity={activity} hasDraft={draft !== null} wishes={wishes.length} />}
        {page === "parents" && <Parents orders={orders} onReceipt={(order) => { go("cart"); setReceipt(order); }} />}
      </main>
      <Footer go={go} />
      {toast && <div className="toast" role="status"><Zebra small /><strong>{toast}</strong></div>}
    </div>
  );
}

function Header({
  page,
  go,
  cart,
  wishes,
  sound,
  setSound,
}: {
  page: Page;
  go: (p: Page) => void;
  cart: number;
  wishes: number;
  sound: boolean;
  setSound: (v: boolean) => void;
}) {
  const nav: [Page, IconName, string][] = [
    ["home", "home", "Home"],
    ["activities", "activity", "Activities"],
    ["shop", "shop", "Shop"],
    ["passport", "passport", "My Passport"],
    ["parents", "parents", "Parents"],
  ];
  return (
    <header>
      <div className="header-inner">
        <button className="logo" onClick={() => go("home")} aria-label="Safari Sparks home">
          <span className="logo-mark">S</span>
          <span>
            Safari Sparks<small>FUN ZONE</small>
          </span>
        </button>
        <nav aria-label="Main navigation">
          {nav.map(([p, icon, label]) => (
            <button
              key={p}
              className={
                page === p ||
                (p === "activities" && page === "activity") ||
                (p === "shop" && page === "product")
                  ? "active"
                  : ""
              }
              onClick={() => go(p)}
            >
              <Icon name={icon} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="tools">
          <button
            className="sound"
            aria-pressed={sound}
            onClick={() => setSound(!sound)}
            aria-label={`Sound ${sound ? "on" : "off"}`}
          >
            <Icon name="sound" />
            <small>{sound ? "ON" : "OFF"}</small>
          </button>
          <button className="tool" onClick={() => go("wishes")} aria-label={`${wishes} wishes`}>
            <Icon name="heart" />
            {wishes > 0 && <b>{wishes}</b>}
          </button>
          <button className="tool" onClick={() => go("cart")} aria-label={`${cart} items in cart`}>
            <Icon name="cart" />
            {cart > 0 && <b>{cart}</b>}
          </button>
        </div>
      </div>
    </header>
  );
}

function Home({ go, openActivity, chooseCategory }: {
  go: (p: Page) => void;
  openActivity: (item: Activity) => void;
  chooseCategory: (category: string) => void;
}) {
  return (
    <>
      <section className="hero shell">
        <div className="hero-copy">
          <div className="eyebrow">
            <span></span>Nairobi's happiest adventure spot
          </div>
          <h1>
            Big adventures.
            <br />
            <em>Bright ideas.</em>
          </h1>
          <p>Climb, create, discover and make awesome memories — all in one amazing place.</p>
          <button className="primary" onClick={() => go("activities")}>
            Find an Adventure <Icon name="arrow" />
          </button>
          <div className="trust">
            <span>
              <Icon name="shield" />
              Safe & supervised
            </span>
            <span>
              <Icon name="star" />
              Made for ages 8–12
            </span>
          </div>
        </div>
        <div className="hero-art">
          <div className="sun"></div>
          <div className="spark s1">
            <Icon name="star" />
          </div>
          <div className="spark s2">
            <Icon name="star" />
          </div>
          <div className="speech">
            <strong>Jambo!</strong>
            <span>I'm Zuri. Let's find your spark!</span>
          </div>
          <Zebra />
          <div className="hill one"></div>
          <div className="hill two"></div>
        </div>
      </section>
      <section className="shell section">
        <div className="section-heading">
          <div>
            <span className="kicker">PICK YOUR PATH</span>
            <h2>What will you try today?</h2>
          </div>
          <button className="text-link" onClick={() => go("activities")}>
            See all adventures <Icon name="arrow" />
          </button>
        </div>
        <div className="category-grid">
          {categories.map((c) => (
            <button className={`category ${c.cls}`} key={c.name} onClick={() => chooseCategory(c.name)}>
              <span className="category-icon">
                <Icon name={c.icon} size={34} />
              </span>
              <span>
                <strong>{c.name}</strong>
                <small>{c.sub}</small>
              </span>
              <Icon name="arrow" />
            </button>
          ))}
        </div>
      </section>
      <section className="popular section">
        <div className="shell">
          <div className="section-heading">
            <div>
              <span className="kicker">TRENDING NOW</span>
              <h2>Popular this week</h2>
            </div>
            <span className="safe-note">
              <Icon name="shield" />
              Always guided by our friendly crew
            </span>
          </div>
          <div className="card-grid">
            {items.slice(0, 3).map((item, i) => (
              <ActivityCard key={item.title} item={item} openActivity={openActivity} featured={i === 0} />
            ))}
          </div>
        </div>
      </section>
      <section className="shell camp">
        <div>
          <span className="camp-tag">
            <Icon name="calendar" />
            NEXT SCHOOL HOLIDAY
          </span>
          <h2>Wild Inventors Camp</h2>
          <p>Five days of experiments, challenges and outdoor adventures.</p>
          <button className="light-button" onClick={() => openActivity(items[5])}>
            Explore the camp <Icon name="arrow" />
          </button>
        </div>
        <div className="camp-date">
          <strong>8–12</strong>
          <span>APRIL</span>
        </div>
        <Zebra small />
      </section>
    </>
  );
}

function ActivityCard({ item, openActivity, featured }: {
  item: Activity;
  openActivity: (item: Activity) => void;
  featured?: boolean;
}) {
  const category = categories.find(({ name }) => name === item.type)!;
  return (
    <button className="activity-card" onClick={() => openActivity(item)}>
      <div className="image-wrap">
        <img src={item.image} alt="" />
        {featured && <span className="popular-badge"><Icon name="star" />MOST POPULAR</span>}
        <span className={"type-badge category-" + category.cls}><Icon name={category.icon} />{item.type}</span>
      </div>
      <div className="card-body">
        <h3>{item.title}</h3>
        <p>Ages {item.minAge}–12 · {item.minutes} min</p>
        <div><strong>{kes(item.price)}</strong><span className="round-arrow"><Icon name="arrow" /></span></div>
      </div>
    </button>
  );
}

function Activities({ filters, toggleFilter, openActivity }: {
  filters: string[];
  toggleFilter: (filter: string) => void;
  openActivity: (activity: Activity) => void;
}) {
  const chips: [string, IconName][] = [
    ["Explorers 8–10", "user"], ["Trailblazers 11–12", "star"], ["This Saturday", "calendar"],
    ["Adventure", "jump"], ["Create", "brush"], ["Science", "flask"], ["Parties", "balloon"],
  ];
  const types = categories.filter(({ name }) => filters.includes(name)).map(({ name }) => name);
  const youngerOnly = filters.includes("Explorers 8–10") && !filters.includes("Trailblazers 11–12");
  const matches = items.filter((item) =>
    (!types.length || types.includes(item.type)) &&
    (!youngerOnly || item.minAge <= 10) &&
    (!filters.includes("This Saturday") || item.saturday));

  return (
    <div className="shell page">
      <div className="page-title">
        <div>
          <span className="kicker">CHOOSE YOUR NEXT STORY</span>
          <h1>Find your adventure</h1>
          <p>Tap what sounds fun. No typing needed.</p>
        </div>
      </div>
      <div className="filter-card">
        <strong>Show me...</strong>
        <div className="chips">
          {chips.map(([label, icon]) => (
            <button className={filters.includes(label) ? "selected" : ""}
              aria-pressed={filters.includes(label)} onClick={() => toggleFilter(label)} key={label}>
              <Icon name={icon} />{label}
              {filters.includes(label) && <Icon name="check" />}
            </button>
          ))}
        </div>
      </div>
      <div className="results-head">
        <h2>Adventures for you</h2>
        <span role="status">{matches.length} {matches.length === 1 ? "match" : "matches"}</span>
      </div>
      {matches.length === 0 && <p className="empty-note">Try a different category or day.</p>}
      <div className="listing-grid">
        {matches.map((item) => <ActivityCard key={item.title} item={item} openActivity={openActivity} />)}
      </div>
    </div>
  );
}

function Back({ onClick, label = "Back" }: { onClick: () => void; label?: string }) {
  return (
    <button className="back" onClick={onClick}>
      <Icon name="back" />
      {label}
    </button>
  );
}

type BookingDraft = { step: number; date: ReturnType<typeof bookingDates>[number]; time: string };

function ActivityDetail({ activity, draft, setDraft, go, addCart }: {
  activity: Activity;
  draft: BookingDraft | null;
  setDraft: (draft: BookingDraft | null) => void;
  go: (page: Page) => void;
  addCart: (line: CartLine) => void;
}) {
  const [dates] = useState(() => bookingDates(activity));
  const current = draft ?? { step: 1, date: dates[0], time: "10:00" };
  const { step, date, time } = current;
  const setStep = (next: number) => setDraft({ ...current, step: next });
  const setDate = (next: BookingDraft["date"]) => setDraft({ ...current, date: next });
  const setTime = (next: string) => setDraft({ ...current, time: next });
  const category = categories.find(({ name }) => name === activity.type)!;
  return (
    <div className="shell page detail-page">
      <Back onClick={() => go("activities")} label="All activities" />
      <div className="detail-grid">
        <div>
          <div className="gallery">
            <img src={activity.image} alt={activity.title} />
            <img src={activity.secondImage} alt="" />
          </div>
          <span className={"type-badge static category-" + category.cls}>
            <Icon name={category.icon} />{activity.type.toUpperCase()}
          </span>
          <h1>{activity.title}</h1>
          <p className="lead">{activity.description}</p>
          <div className="facts">
            <span>
              <Icon name="user" />
              <b>Ages</b>{activity.minAge}–12 years
            </span>
            <span>
              <Icon name="clock" />
              <b>Duration</b>{activity.minutes} minutes
            </span>
            <span>
              <Icon name="shield" />
              <b>Safety</b>Guide included
            </span>
          </div>
          <div className="what">
            <h2>What you'll do</h2>
            <ul>
              {activity.highlights.map((highlight) => <li key={highlight}><Icon name="check" />{highlight}</li>)}
            </ul>
          </div>
        </div>
        <aside className="booking">
          <div className="price">
            <span>From</span>
            <strong>{kes(activity.price)}</strong>
            <small>per adventurer</small>
          </div>
          <div className="stepper">
            {["Choose date", "Choose time", "Review"].map((s, i) => (
              <div className={step >= i + 1 ? "done" : ""} key={s}>
                <b>{step > i + 1 ? <Icon name="check" /> : i + 1}</b>
                <span>{s}</span>
              </div>
            ))}
          </div>
          {step === 1 && (
            <div className="book-stage">
              <h3>When are you coming?</h3>
              <p>Pick a day that works for you.</p>
              <div className="date-grid">
                {dates.map((d) => (
                  <button className={date.label === d.label && date.month === d.month ? "chosen" : ""} onClick={() => setDate(d)}
                    aria-pressed={date.label === d.label && date.month === d.month} key={d.label + d.month}>
                    <small>{d.month.toUpperCase()}</small>
                    <b>{d.label}</b>
                  </button>
                ))}
              </div>
              <button className="primary wide" onClick={() => setStep(2)}>
                Choose a time <Icon name="arrow" />
              </button>
            </div>
          )}
          {step === 2 && (
            <div className="book-stage">
              <h3>Pick a start time</h3>
              <p>{date.label} {date.month}</p>
              <div className="time-grid">
                {["10:00", "11:30", "14:00", "15:30"].map((t) => (
                  <button className={time === t ? "chosen" : ""} onClick={() => setTime(t)} aria-pressed={time === t} key={t}>
                    {t}
                  </button>
                ))}
              </div>
              <button className="primary wide" onClick={() => setStep(3)}>
                Review booking <Icon name="arrow" />
              </button>
            </div>
          )}
          {step === 3 && (
            <div className="book-stage review">
              <h3>Ready for adventure?</h3>
              <div>
                <span>
                  <Icon name="calendar" />
                  {date.label} {date.month}
                </span>
                <strong>{time}</strong>
              </div>
              <div>
                <span>
                  <Icon name="user" />1 adventurer
                </span>
                <strong>{kes(activity.price)}</strong>
              </div>
              <button
                className="primary wide"
                onClick={() => {
                  addCart({
                    id: [activity.title, date.label, date.month, time].join("|"),
                    title: activity.title,
                    image: activity.image,
                    price: activity.price,
                    quantity: 1,
                    detail: [date.label, date.month, "·", time].join(" "),
                    isBooking: true,
                  });
                  setDraft(null);
                  go("cart");
                }}
              >
                Add booking to cart <Icon name="cart" />
              </button>
              <button className="change" onClick={() => setStep(1)}>
                Change date or time
              </button>
            </div>
          )}
          <div className="zuri-tip">
            <Zebra small />
            <p>
              <strong>Zuri's tip</strong>Wear comfy clothes. Ask your guide what you’ll need for this activity.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Shop({ wishes, toggleWish, addProduct, openProduct, savedOnly }: {
  wishes: string[];
  toggleWish: (title: string) => void;
  addProduct: (product: ShopProduct) => void;
  openProduct: (product: ShopProduct) => void;
  savedOnly: boolean;
}) {
  const [filter, setFilter] = useState("All goodies");
  const visibleProducts = products.filter((item) =>
    (!savedOnly || wishes.includes(item.title)) && (filter === "All goodies" || item.filter === filter));
  return (
    <div className="shell page">
      <div className="page-title shop-title">
        <div>
          <span className="kicker">{savedOnly ? "MY STUFF" : "TAKE THE FUN HOME"}</span>
          <h1>{savedOnly ? "My wish list" : "Zuri's Spark Shop"}</h1>
          {!savedOnly && <p>Kits, crafts and gear chosen for curious minds.</p>}
        </div>
        <div className="shop-art">
          <Icon name="flask" size={56} />
          <Icon name="brush" size={56} />
        </div>
      </div>
      <div className="chips shop-chips">
        {!savedOnly && ["All goodies", "Science kits", "Craft kits", "Gear", "Toys", "Party packs"].map((label) => (
          <button className={label === filter ? "selected" : ""} key={label}
            aria-pressed={label === filter} onClick={() => setFilter(label)}>{label}</button>
        ))}
      </div>
      {visibleProducts.length === 0 && <p className="empty-note">Your wish list is empty. Save something you like in the shop.</p>}
      <div className="product-grid">
        {visibleProducts.map((p) => (
          <article className="product-card" key={p.title}>
            <button
              className={`heart ${wishes.includes(p.title) ? "liked" : ""}`}
              onClick={() => toggleWish(p.title)}
              aria-label={(wishes.includes(p.title) ? "Remove from wish list: " : "Add to wish list: ") + p.title}
              aria-pressed={wishes.includes(p.title)}
            >
              <Icon name="heart" filled={wishes.includes(p.title)} />
            </button>
            <button className="product-img" aria-label={"View " + p.title} onClick={() => openProduct(p)}>
              <img src={p.image} alt="" />
              <span>{p.age}</span>
            </button>
            <div>
              <small>{p.type}</small>
              <button className="product-name" onClick={() => openProduct(p)}>
                <h3>{p.title}</h3>
              </button>
              <strong>{kes(p.price)}</strong>
              <button className="cart-button" onClick={() => addProduct(p)}>
                <Icon name="cart" />
                Add to Cart
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function Product({ product, go, wishes, toggleWish, addProduct }: {
  product: ShopProduct;
  go: (page: Page) => void;
  wishes: string[];
  toggleWish: (title: string) => void;
  addProduct: (product: ShopProduct, quantity: number) => void;
}) {
  const [qty, setQty] = useState(1);
  const liked = wishes.includes(product.title);
  const galleryImages = product.galleryImages ?? [product.image, photos.climb];
  return (
    <div className="shell page">
      <Back onClick={() => go("shop")} label="Back to shop" />
      <div className="product-detail">
        <div className={galleryImages.length ? "product-gallery" : "product-gallery single-photo"}>
          <img src={product.image} alt={product.imageAlt ?? product.title} />
          {galleryImages.length > 0 && (
            <div>
              {galleryImages.map((image, index) => <img key={index} src={image} alt="" />)}
            </div>
          )}
        </div>
        <div className="product-info">
          <span className="type-badge static">
            <Icon name="flask" />
            {product.type.toUpperCase()}
          </span>
          <h1>{product.title}</h1>
          <p className="lead">{product.description}</p>
          <div className="rating">
            <Icon name="star" filled />
            <Icon name="star" filled />
            <Icon name="star" filled />
            <Icon name="star" filled />
            <Icon name="star" filled />
            <span>Kid-tested favourite</span>
          </div>
          <strong className="big-price">{kes(product.price)}</strong>
          <div className="included">
            <b>Inside the box</b>
            {product.contents.map((item) => <span key={item}><Icon name="check" />{item}</span>)}
          </div>
          <label>How many?</label>
          <div className="quantity">
            <button aria-label="Decrease quantity" disabled={qty === 1} onClick={() => setQty(qty - 1)}>
              <Icon name="minus" />
            </button>
            <b>{qty}</b>
            <button aria-label="Increase quantity" disabled={qty === 99} onClick={() => setQty(qty + 1)}>
              <Icon name="plus" />
            </button>
          </div>
          <button className="primary wide" onClick={() => addProduct(product, qty)}>
            Add {qty} to Cart · {kes(product.price * qty)}
          </button>
          <button className="wish-button" aria-pressed={liked} onClick={() => toggleWish(product.title)}>
            <Icon name="heart" filled={liked} />
            {liked ? "Saved to Wish List" : "Add to Wish List"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Passport({ go, wishes, activity, hasDraft }: {
  go: (page: Page) => void;
  wishes: number;
  activity: Activity;
  hasDraft: boolean;
}) {
  const [avatar, setAvatar] = useLocalState("safari-sparks:avatar", "Zuri");
  return (
    <div className="passport-page">
      <div className="shell page">
        <div className="passport-hero">
          <div>
            <span className="kicker">MY ADVENTURE PASSPORT</span>
            <h1>Jambo, Explorer!</h1>
            <p>Every adventure adds a new story to your trail.</p>
            <div className="avatar-row">
              {[["Zuri", "zuri", ""], ["Lion", "lion", "🦁"], ["Bird", "bird", "🐦"], ["Elephant", "add", "🐘"]].map(([name, style, emoji]) => (
                <button type="button" key={name} className={"avatar " + style}
                  aria-label={name} aria-pressed={avatar === name} onClick={() => setAvatar(name)}>
                  {name === "Zuri" ? <Zebra small /> : emoji}
                  {avatar === name && <Icon name="check" />}
                </button>
              ))}
              <span>
                Pick your character
                <br />
                <small>No photo needed</small>
              </span>
            </div>
          </div>
          <div className="progress-ring">
            <div>
              <strong>6</strong>
              <span>of 10 stamps</span>
            </div>
          </div>
        </div>
        <section className="passport-section">
          <div className="section-heading">
            <div>
              <span className="kicker">YOUR ADVENTURE TRAIL</span>
              <h2>Keep going — you're on a roll!</h2>
            </div>
            <span className="next-badge">
              <Icon name="star" />4 more to unlock Trail Master
            </span>
          </div>
          <div className="trail">
            <div className="trail-line"></div>
            {[
              ["jump", "Mountain Mover", "VISIT 1"],
              ["flask", "Slime Scientist", "WORKSHOP"],
              ["brush", "Colour Creator", "WORKSHOP"],
              ["star", "Brave Explorer", "VISIT 5"],
              ["balloon", "Party Pal", "BIRTHDAY"],
              ["activity", "Rope Ranger", "VISIT 6"],
            ].map(([i, n, s], idx) => (
              <div className="stamp" key={n}>
                <div>
                  <Icon name={i as IconName} size={30} />
                </div>
                <strong>{n}</strong>
                <small>{s}</small>
                {idx === 5 && <span>NEW</span>}
              </div>
            ))}
          </div>
        </section>
        <div className="passport-grid">
          <section className="resume">
            <span className="kicker">{hasDraft ? "PICK UP WHERE YOU LEFT OFF" : "TRY AN ADVENTURE"}</span>
            <div>
              <img src={activity.image} alt="" />
              <div>
                <h3>{activity.title}</h3>
                <p>{hasDraft ? "Continue your demo booking." : "Choose a date and time to get started."}</p>
                <button className="primary" onClick={() => go("activity")}>
                  {hasDraft ? "Keep booking" : "Explore activity"} <Icon name="arrow" />
                </button>
              </div>
            </div>
          </section>
          <section className="wish-summary">
            <Icon name="heart" size={34} />
            <div>
              <span className="kicker">MY WISH LIST</span>
              <h3>
                {wishes} awesome {wishes === 1 ? "thing" : "things"} saved
              </h3>
              <button className="text-link" onClick={() => go("wishes")}>
                See My Stuff <Icon name="arrow" />
              </button>
            </div>
          </section>
        </div>
        <div className="safety-strip">
          <Icon name="shield" />
          <span>
            <strong>Your passport is private.</strong> No chat, no ads, and no personal details
            needed.
          </span>
        </div>
      </div>
    </div>
  );
}

function Parents({ orders, onReceipt }: { orders: Order[]; onReceipt: (order: Order) => void }) {
  const [history, setHistory] = useState<"bookings" | "receipts" | null>(null);
  const matches = orders.filter((order) => history === "receipts" || order.lines.some((line) => line.isBooking));
  function showHistory(section: "bookings" | "receipts") {
    setHistory(section);
  }
  return (
    <div className="shell page parents-page">
      <div className="parents-hero">
        <div>
          <span className="kicker">PARENTS' CORNER</span>
          <h1>
            Fun for them.
            <br />
            Peace of mind for you.
          </h1>
          <p>Everything you need to plan a safe, brilliant day at Safari Sparks.</p>
        </div>
        <div className="shield-art">
          <Icon name="shield" size={90} />
          <Icon name="check" size={42} />
        </div>
      </div>
      <div className="parent-links">
        <button onClick={() => showHistory("bookings")}>
          <Icon name="calendar" />
          <span>
            <b>My bookings</b>
            <small>View demo bookings</small>
          </span>
          <Icon name="arrow" />
        </button>
        <button onClick={() => showHistory("receipts")}>
          <Icon name="print" />
          <span>
            <b>Receipts</b>
            <small>View and print</small>
          </span>
          <Icon name="arrow" />
        </button>
        <button onClick={() => document.getElementById("safety")?.scrollIntoView()}>
          <Icon name="shield" />
          <span>
            <b>Safety first</b>
            <small>Our promise to families</small>
          </span>
          <Icon name="arrow" />
        </button>
      </div>
      {history && <section className="demo-history" aria-live="polite">
        <h2>{history === "bookings" ? "Demo bookings" : "Demo receipts"}</h2>
        {matches.length === 0 && <p>Your completed demo orders will appear here.</p>}
        {matches.map((order) => <button key={order.code} className="text-link" onClick={() => onReceipt(order)}>
          {order.code} <Icon name="arrow" />
        </button>)}
      </section>}
      <div className="info-grid">
        <section id="safety">
          <div className="info-icon">
            <Icon name="shield" />
          </div>
          <h2>Safe play, always</h2>
          <p>
            Our trained crew supervises every activity. Equipment is checked daily and cleaned
            between sessions.
          </p>
          <details><summary>Read our full safety promise</summary><p>Arrive early for a briefing. Tell your guide about any support needs and follow equipment instructions.</p></details>
        </section>
        <section>
          <div className="info-icon">
            <Icon name="clock" />
          </div>
          <h2>Opening hours</h2>
          <p>
            <b>Monday–Friday</b>
            <span>10:00–18:00</span>
          </p>
          <p>
            <b>Weekends & holidays</b>
            <span>09:00–19:00</span>
          </p>
        </section>
        <section>
          <div className="info-icon">
            <Icon name="map" />
          </div>
          <h2>Find us in Nairobi</h2>
          <p>
            Karura Way, near Limuru Road
            <br />
            Free family parking available
          </p>
          <a className="map-button" href="https://www.google.com/maps/search/?api=1&query=Karura+Forest+Limuru+Road+Nairobi" target="_blank" rel="noreferrer">
            <Icon name="map" />
            Open in Maps
          </a>
        </section>
        <section>
          <div className="info-icon">
            <Icon name="phone" />
          </div>
          <h2>Need a hand?</h2>
          <p>Our friendly team is here to help with bookings and questions.</p>
          <p>A WhatsApp contact will be available when the venue launches.</p>
        </section>
      </div>
      <div className="privacy-note" id="privacy">
        <Icon name="shield" />
        <div>
          <h3>Children's privacy matters</h3>
          <p>
            We collect no personal data from children. Parent information is handled under Kenya's
            Data Protection Act 2019.
          </p>
        </div>
        <details><summary>Read our privacy note</summary><p>This demo stores your basket, character and demo receipts in this browser. It asks for no names or contact details.</p></details>
      </div>
    </div>
  );
}

function Footer({ go }: { go: (p: Page) => void }) {
  return (
    <footer>
      <div className="shell footer-grid">
        <div>
          <button className="logo footer-logo" onClick={() => go("home")}>
            <span className="logo-mark">S</span>
            <span>
              Safari Sparks<small>FUN ZONE</small>
            </span>
          </button>
          <p>Where Nairobi's young explorers come to play, create and discover.</p>
        </div>
        <div>
          <b>Visit us</b>
          <span>Karura Way, Nairobi</span>
          <span>Mon–Fri: 10:00–18:00</span>
          <span>Weekends: 09:00–19:00</span>
        </div>
        <div>
          <b>For parents</b>
          <button onClick={() => go("parents")}>Safety & supervision</button>
          <button onClick={() => go("parents")}>Privacy note</button>
          <button onClick={() => go("parents")}>Contact & WhatsApp</button>
        </div>
        <div>
          <b>Follow the fun</b>
          <div className="socials">
            <span>ig</span>
            <span>f</span>
            <span>yt</span>
          </div>
          <small>No ads. No child data. Just fun.</small>
        </div>
      </div>
      <div className="shell legal">
        © 2026 Safari Sparks Fun Zone <span>Made with care in Nairobi, Kenya</span>
      </div>
    </footer>
  );
}

export default App;
