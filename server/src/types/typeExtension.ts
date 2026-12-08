import { SafeUser } from "./userTypes.js";

declare global {
    namespace Express{
        interface User extends SafeUser {}
    }
}
export{}