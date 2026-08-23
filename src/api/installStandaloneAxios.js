import axios from "axios";
import { STANDALONE_MODE } from "../config/runtime";
import { standaloneAxiosAdapter } from "./standaloneAdapter";

if (STANDALONE_MODE) {
  axios.defaults.adapter = standaloneAxiosAdapter;
}
