(function () {
    const modelCards = document.querySelectorAll(".model-card");
    const sections = {
        classifier: document.getElementById("classifierSection"),
        regressor: document.getElementById("regressorSection"),
    };
    const cardsContainer = document.getElementById("modelCards");
    const backBtns = document.querySelectorAll(".back-btn");

    let classifierAccuracy = null;
    let regressorAccuracy = null;

    modelCards.forEach((card) => {
        card.addEventListener("click", () => {
            const model = card.dataset.model;
            cardsContainer.style.display = "none";
            sections[model].style.display = "block";
            if (model === "classifier" && !classifierAccuracy) {
                fetchAccuracy("classifier");
            } else if (model === "regressor" && !regressorAccuracy) {
                fetchAccuracy("regressor");
            }
            window.scrollTo({ top: sections[model].offsetTop - 20, behavior: "smooth" });
        });
    });

    backBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            const model = btn.dataset.section;
            sections[model].style.display = "none";
            cardsContainer.style.display = "grid";
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    });

    function fetchAccuracy(modelType) {
        fetch("/accuracy", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ model: modelType }),
        })
            .then((res) => res.json())
            .then((data) => {
                if (modelType === "classifier") {
                    classifierAccuracy = data.accuracy;
                    document.getElementById("classifierAccuracy").textContent =
                        (data.accuracy * 100).toFixed(2) + "%";
                } else {
                    regressorAccuracy = data.accuracy;
                    document.getElementById("regressorAccuracy").textContent =
                        (data.accuracy * 100).toFixed(2) + "%";
                }
            })
            .catch(() => {
                if (modelType === "classifier") {
                    document.getElementById("classifierAccuracy").textContent = "N/A";
                } else {
                    document.getElementById("regressorAccuracy").textContent = "N/A";
                }
            });
    }

    document.querySelectorAll(".predict-btn").forEach((btn) => {
        btn.addEventListener("click", function () {
            const model = this.dataset.model;
            const btnText = this.querySelector(".btn-text");
            const btnLoader = this.querySelector(".btn-loader");

            const fields =
                model === "classifier"
                    ? [
                          "income_annum",
                          "loan_amount",
                          "cibil_score",
                          "loan_term",
                          "no_of_dependents",
                      ]
                    : ["enginesize", "horsepower", "curbweight"];

            const payload = { model };
            let valid = true;

            fields.forEach((f) => {
                const el = document.getElementById(f);
                const val = parseFloat(el.value);
                if (isNaN(val)) {
                    el.style.borderColor = "#DC2626";
                    valid = false;
                } else {
                    el.style.borderColor = "";
                    payload[f] = val;
                }
            });

            if (!valid) return;

            btnText.style.display = "none";
            btnLoader.style.display = "inline-block";
            this.disabled = true;

            const resultEl = document.getElementById(model + "Result");
            const resultValue = document.getElementById(model + "ResultValue");
            resultEl.style.display = "none";

            fetch("/predict", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            })
                .then((res) => res.json())
                .then((data) => {
                    if (data.error) {
                        resultValue.textContent = "Error: " + data.error;
                        resultValue.className = "result-value rejected";
                    } else {
                        if (model === "classifier") {
                            const pred = data.prediction.trim();
                            resultValue.textContent = pred;
                            resultValue.className =
                                "result-value " +
                                (pred.toLowerCase() === "approved"
                                    ? "approved"
                                    : "rejected");
                        } else {
                            resultValue.textContent = "$" + Number(data.prediction).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                            resultValue.className = "result-value approved";
                        }
                    }
                    resultEl.style.display = "block";
                })
                .catch(() => {
                    resultValue.textContent = "Request failed. Please try again.";
                    resultValue.className = "result-value rejected";
                    resultEl.style.display = "block";
                })
                .finally(() => {
                    btnText.style.display = "inline";
                    btnLoader.style.display = "none";
                    this.disabled = false;
                });
        });
    });
})();
