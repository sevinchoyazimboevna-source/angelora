console.log("Products frontend javascript file");

$(function () {
  /* ---------- category tabs + search filter ---------- */
  $("#category-tabs a").on("click", function (e) {
    e.preventDefault();
    $("#category-tabs a").removeClass("active");
    $(this).addClass("active");
    applyFilters();
  });
  $("#product-search").on("keyup", applyFilters);

  function applyFilters() {
    const cat = $("#category-tabs a.active").data("cat");
    const term = $("#product-search").val().trim().toLowerCase();
    let visible = 0;

    $(".product-row").each(function () {
      const $row = $(this);
      const rowCat = $row.data("category");
      const rowName = String($row.data("name")).toLowerCase();
      const match =
        (cat === "All" || rowCat === cat) && rowName.indexOf(term) !== -1;
      $row.toggle(match);
      if (match) visible++;
    });

    $("#no-results").toggle(visible === 0);
  }

  /* ---------- Add product modal ---------- */
  $("#add-product-btn").on("click", () =>
    $("#add-modal-overlay").addClass("open"),
  );
  $("#add-modal-close, #add-modal-cancel").on("click", () =>
    $("#add-modal-overlay").removeClass("open"),
  );
  $("#add-modal-overlay").on("click", function (e) {
    if (e.target === this) $(this).removeClass("open");
  });

  $(".product-collection").on("change", function () {
    if ($(this).val() === "DRINK") {
      $("#add-size-field").hide();
      $("#add-volume-field").show();
    } else {
      $("#add-volume-field").hide();
      $("#add-size-field").show();
    }
  });

  /* ---------- Edit product modal ---------- */
  $(document).on("click", ".product-row .edit", function () {
    const $row = $(this).closest(".product-row");

    $("#edit-product-id").val($row.data("id"));
    $("#edit-name").val($row.data("name"));
    $("#edit-desc").val($row.data("desc"));
    $("#edit-price").val($row.data("price"));
    $("#edit-stock").val($row.data("stock"));
    $("#edit-collection").val($row.data("category"));
    $("#edit-size").val($row.data("carat"));
    $("#edit-material").val($row.data("material"));
    $("#edit-status").val($row.data("status"));

    if ($row.data("category") === "DRINK") {
      $("#edit-size-field").hide();
      $("#edit-volume-field").show();
    } else {
      $("#edit-volume-field").hide();
      $("#edit-size-field").show();
    }

    $("#edit-modal-overlay").addClass("open");
  });

  $("#edit-collection").on("change", function () {
    if ($(this).val() === "DRINK") {
      $("#edit-size-field").hide();
      $("#edit-volume-field").show();
    } else {
      $("#edit-volume-field").hide();
      $("#edit-size-field").show();
    }
  });

  $("#edit-modal-close, #edit-modal-cancel").on("click", () =>
    $("#edit-modal-overlay").removeClass("open"),
  );
  $("#edit-modal-overlay").on("click", function (e) {
    if (e.target === this) $(this).removeClass("open");
  });

  $("#edit-product-form").on("submit", function (e) {
    e.preventDefault();
    const id = $("#edit-product-id").val();
    const collection = $("#edit-collection").val();

    const payload = {
      productName: $("#edit-name").val(),
      productDesc: $("#edit-desc").val(),
      productPrice: Number($("#edit-price").val()),
      productLeftCount: Number($("#edit-stock").val()),
      productCollection: collection,
      productCarat: Number($("#edit-size").val()),
      productMaterial: $("#edit-material").val(),
      productStatus: $("#edit-status").val(),
    };
    if (collection === "DRINK") {
      payload.productVolume = Number($("#edit-volume").val());
    } else {
      payload.productSize = $("#edit-size").val();
    }

    $.ajax({
      url: `/admin/product/${id}`,
      method: "POST",
      contentType: "application/json",
      data: JSON.stringify(payload),
    })
      .done(function (response) {
        if (response.data) {
          location.reload();
        } else {
          alert("Product update failed");
        }
      })
      .fail(function () {
        alert("Product update failed");
      });
  });

  /* ---------- soft-delete (sets productStatus to DELETE via the existing update endpoint) ---------- */
  $(document).on("click", ".product-row .del", function () {
    const $row = $(this).closest(".product-row");
    const id = $row.data("id");
    if (!confirm("Delete this product?")) return;

    $.ajax({
      url: `/admin/product/${id}`,
      method: "POST",
      contentType: "application/json",
      data: JSON.stringify({ productStatus: "DELETE" }),
    })
      .done(function (response) {
        if (response.data) {
          $row.remove();
        } else {
          alert("Delete failed");
        }
      })
      .fail(function () {
        alert("Delete failed");
      });
  });
});

function validateForm() {
  const productName = $(".product-name").val();
  const productPrice = $(".product-price").val();
  const productLeftCount = $(".product-left-count").val();
  const productCollection = $(".product-collection").val();

  if (
    !productName ||
    !productPrice ||
    !productLeftCount ||
    !productCollection
  ) {
    alert("Please fill in all required fields");
    return false;
  }
  return true;
}

function previewAddImage(input, order) {
  const file = input.files[0];
  if (!file) return;
  const validImageTypes = ["image/jpg", "image/jpeg", "image/png"];
  if (!validImageTypes.includes(file.type)) {
    alert("Please insert only jpg, jpeg, png");
    return;
  }
  const reader = new FileReader();
  reader.onload = function () {
    $(`#add-image-preview-${order}`).attr("src", reader.result);
  };
  reader.readAsDataURL(file);
}
