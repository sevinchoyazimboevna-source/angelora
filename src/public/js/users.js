console.log("Users frontend javascript file");

$(function () {
  $("#user-search").on("keyup", function () {
    const term = $(this).val().trim().toLowerCase();
    let visible = 0;
    $(".user-row").each(function () {
      const $row = $(this);
      const name = String($row.data("name")).toLowerCase();
      const phone = String($row.data("phone")).toLowerCase();
      const match = name.indexOf(term) !== -1 || phone.indexOf(term) !== -1;
      $row.toggle(match);
      if (match) visible++;
    });
    $("#no-results").toggle(visible === 0);
  });

  $(".member-status").on("change", function (e) {
    const id = e.target.id;
    const memberStatus = $(this).val();

    $.ajax({
      url: "/admin/user/edit",
      method: "POST",
      contentType: "application/json",
      data: JSON.stringify({ _id: id, memberStatus: memberStatus }),
    })
      .done(function (response) {
        if (!response.data) alert("Update failed");
      })
      .fail(function () {
        alert("Update failed");
      });
  });

  $(document).on("click", ".user-row .del", function () {
    const $row = $(this).closest(".user-row");
    const id = $(this).data("id");
    if (!confirm("Delete this user?")) return;

    $.ajax({
      url: "/admin/user/edit",
      method: "POST",
      contentType: "application/json",
      data: JSON.stringify({ _id: id, memberStatus: "DELETE" }),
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
