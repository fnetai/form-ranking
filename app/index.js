import React from "react";

import Form from '../src';

// A page to look at the ranking with: open it with ?show=<name>.
const shows = {
  all: { title: "What matters most to you?", description: "Pick them in order.", input: { options: ["Price", "Quality", "Speed", "Support"], required: true } },
  top: { title: "Your top three", description: "Of these six.", input: { options: ["Berlin", "Istanbul", "Lisbon", "Oslo", "Rome", "Vienna"], max: 3, required: true } },
  start: { title: "Is this still your order?", input: { options: [{ value: "tea", label: "Tea", description: "Black, with lemon" }, { value: "coffee", label: "Coffee", description: "Filter" }, { value: "water", label: "Water" }], value: ["coffee", "tea", "water"] } }
};

export default function App() {
  const name = new URLSearchParams(window.location.search).get("show") || "all";
  const [answer, setAnswer] = React.useState();

  if (answer !== undefined) {
    return <Form key="sent" title="Thank you" description={JSON.stringify(answer)} input={{ options: [] }} controls={[{ title: "Again", action: () => setAnswer(undefined) }]} />;
  }

  return <Form key={name} {...(shows[name] || shows.all)} actionAnswer={setAnswer} />;
}
