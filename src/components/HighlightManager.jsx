import { createContext, useContext, useState } from "react";

const HighlightContext = createContext();

export const useHighlight = () => useContext(HighlightContext);

export const HighlightProvider = ({ children }) => {
  const [highlightText, setHighlightText] = useState("");
  const [targetPage, setTargetPage] = useState(null);

  const highlightCitation = (id) => {
    switch (id) {
      case 1:
        setHighlightText("EBITDA of USD 2.3 bn");
        setTargetPage(3);
        break;
      case 2:
        setHighlightText("higher revenue and cost management");
        setTargetPage(5);
        break;
      case 3:
        setHighlightText("Gain on sale of non-current assets");
        setTargetPage(15);
        break;
      default:
        setHighlightText("");
        setTargetPage(null);
    }
  };

  return (
    <HighlightContext.Provider value={{
      highlightText,
      targetPage,
      highlightCitation
    }}>
      {children}
    </HighlightContext.Provider>
  );
};
