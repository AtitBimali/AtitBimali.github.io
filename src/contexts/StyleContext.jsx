import { createContext } from "react";

const StyleContext = createContext({
  isDark: false,
  changeTheme: () => {},
  openNewsletter: () => {},
  notify: () => {}
});

export const StyleProvider = StyleContext.Provider;
export default StyleContext;
