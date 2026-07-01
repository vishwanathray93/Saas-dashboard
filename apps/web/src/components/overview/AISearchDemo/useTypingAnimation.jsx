import { useEffect, useState } from "react";

export default function useTypingAnimation(

    text = ""

) {

    const [query, setQuery] = useState("");

    const [caret, setCaret] = useState(true);

    useEffect(() => {

        let index = 0;

        const timer = setInterval(() => {

            index++;

            setQuery(

                text.slice(0, index)

            );

            if (index >= text.length) {

                clearInterval(timer);

            }

        }, 70);

        return () => clearInterval(timer);

    }, [text]);

    useEffect(() => {

        const timer = setInterval(() => {

            setCaret((v) => !v);

        }, 500);

        return () => clearInterval(timer);

    }, []);

    return {

        query,

        caret

    };

}