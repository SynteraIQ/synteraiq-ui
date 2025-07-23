import React, { useState } from "react";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/form/SelectComponent";

export default {
  title: "Form/Select",
  component: Select,
};

export const Default = () => {
  return (
  <Select>
    <SelectTrigger>
      <SelectValue placeholder="Select an option" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="1">1</SelectItem>
    </SelectContent>
    </Select>
  );
};

