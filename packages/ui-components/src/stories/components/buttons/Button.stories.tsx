import React, { useState } from "react";
import { Button } from "@/components/buttons/Button";

export default {
  title: "Buttons/Button",
  component: Button,
};

export const Default = () => {
  return (
    <div style={{ maxWidth: 400 }}>
      <Button>Click me</Button>
    </div>
  );
};
