import httpClient from "../httpClient";
import { USER } from "../endpoints";

const birthdayService = {
  async getBirthdays(config = {}) {
    return httpClient.get(USER.BIRTHDAYS, config);
  },
};

export default birthdayService;

