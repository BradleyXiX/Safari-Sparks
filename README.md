# Safari Sparks Fun Zone

A React and TypeScript implementation of the Safari Sparks Figma Make design for USIU-Africa's SFE 4010A HCI assignment. The site lets children ages 8–12 discover activities and save products. A parent checkout simulation demonstrates how bookings and purchases work.

## Run locally

Use Node.js 22.12+ or 24 LTS.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` to create the production files in `dist/`. Use `npm run preview` to serve that build.

## Class demonstration

1. On Home, choose Science. Open Slime Science Lab and go through date, time, and review.
2. In Shop, save a product and open My wish list from the heart in the header. Add some items from the product detail page and check the line totals in the cart.
3. Enter `12` in the parent gate, choose M-Pesa or card, and simulate payment. Print the ticket or receipt. Its QR code contains the demo reference.
4. Open My Passport to change avatars or view the sample stamp trail. Open Parents’ Corner to revisit demo bookings and receipts.

The site stores cart items, wishes, the avatar and demo receipts in the current browser. It asks for no personal or payment details. Prices, bookings, and the Passport stamp trail are for demonstration. The site uses the Figma export’s original photos and mascot. Google Fonts supplies Fredoka and Nunito when available.

## Source

- `src/App.tsx` contains the screens, navigation, and shared cart state.
- `src/catalog.ts` contains the activity and product catalogues and demo booking dates.
- `src/Checkout.tsx` handles the parent gate, payment simulation, and printable receipt.
- `src/index.css` defines the responsive layout and styles.
